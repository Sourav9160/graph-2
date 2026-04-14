from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import numpy as np
from sympy import sympify, lambdify, symbols, solve, Eq
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application, convert_xor
import math
import re

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class GraphOptions(BaseModel):
    range_min: float = -10
    range_max: float = 10
    points: int = 1000
    animation_type: str = "draw"
    duration: int = 2000
    frame_rate: int = 60

class GraphRequest(BaseModel):
    equation: str
    options: Optional[GraphOptions] = GraphOptions()

class ValidateRequest(BaseModel):
    equation: str

class CreativeEquation(BaseModel):
    name: str
    equation: str
    description: str
    type: str
    params: Optional[Dict[str, Any]] = None

# Enhanced Graph Engine
class GraphEngine:
    @staticmethod
    def parse_equation(equation: str):
        try:
            x, y, t = symbols('x y t')
            
            # Clean and prepare equation
            clean_eq = equation.strip()
            
            # Replace common math notations
            replacements = [
                ('^', '**'),
                ('π', 'pi'),
                ('×', '*'),
                ('÷', '/'),
                ('√', 'sqrt'),
            ]
            
            for old, new in replacements:
                clean_eq = clean_eq.replace(old, new)
            
            # Check if it's an implicit equation (contains = or y)
            is_implicit = '=' in clean_eq or 'y' in clean_eq.lower()
            
            transformations = standard_transformations + (
                implicit_multiplication_application,
                convert_xor,
            )
            
            if is_implicit:
                # Handle implicit equations like x^2 + y^2 = 1
                if '=' in clean_eq:
                    parts = clean_eq.split('=')
                    if len(parts) == 2:
                        left = parse_expr(parts[0], transformations=transformations, local_dict={'x': x, 'y': y})
                        right = parse_expr(parts[1], transformations=transformations, local_dict={'x': x, 'y': y})
                        expr = left - right
                        return {
                            "success": True,
                            "equation": f"{left} = {right}",
                            "expr": expr,
                            "type": "implicit"
                        }
                else:
                    # Expression contains y, try to solve for y
                    expr = parse_expr(clean_eq, transformations=transformations, local_dict={'x': x, 'y': y})
                    try:
                        solutions = solve(expr, y)
                        if solutions:
                            return {
                                "success": True,
                                "equation": str(solutions[0]),
                                "expr": solutions[0],
                                "type": "explicit",
                                "all_solutions": solutions
                            }
                    except:
                        pass
                    
                    return {
                        "success": True,
                        "equation": str(expr),
                        "expr": expr,
                        "type": "implicit"
                    }
            else:
                # Standard f(x) equation
                expr = parse_expr(clean_eq, transformations=transformations, local_dict={'x': x})
                return {
                    "success": True,
                    "equation": str(expr),
                    "expr": expr,
                    "type": "explicit"
                }
                
        except Exception as e:
            return {"success": False, "error": f"Could not parse equation: {str(e)}"}

    @staticmethod
    def generate_data_points(expr, options: GraphOptions, equation_type="explicit", all_solutions=None):
        x, y = symbols('x y')
        data = []
        
        try:
            if equation_type == "implicit":
                # For implicit equations, sample points and solve
                x_vals = np.linspace(options.range_min, options.range_max, options.points)
                
                for x_val in x_vals:
                    try:
                        # Substitute x and solve for y
                        eq_at_x = expr.subs(x, x_val)
                        solutions = solve(eq_at_x, y)
                        
                        for sol in solutions:
                            y_val = complex(sol)
                            if abs(y_val.imag) < 1e-10:  # Nearly real
                                y_val = y_val.real
                                if np.isfinite(y_val) and abs(y_val) < 1e6:
                                    data.append({"x": round(float(x_val), 6), "y": round(float(y_val), 6)})
                    except:
                        continue
                        
            else:
                # Standard explicit function
                if all_solutions and len(all_solutions) > 1:
                    # Plot all branches
                    for solution in all_solutions[:2]:  # Limit to 2 branches
                        f = lambdify(x, solution, modules=['numpy'])
                        x_vals = np.linspace(options.range_min, options.range_max, options.points // len(all_solutions))
                        
                        for x_val in x_vals:
                            try:
                                y_val = float(f(x_val))
                                if np.isfinite(y_val) and abs(y_val) < 1e6:
                                    data.append({"x": round(float(x_val), 6), "y": round(y_val, 6)})
                            except:
                                pass
                else:
                    f = lambdify(x, expr, modules=['numpy'])
                    x_vals = np.linspace(options.range_min, options.range_max, options.points)
                    
                    for x_val in x_vals:
                        try:
                            y_val = float(f(x_val))
                            if np.isfinite(y_val) and abs(y_val) < 1e6:
                                data.append({"x": round(float(x_val), 6), "y": round(y_val, 6)})
                        except:
                            pass
            
            # Sort data by x coordinate for proper line drawing
            data.sort(key=lambda p: p["x"])
            return data
            
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error generating data: {str(e)}")

    @staticmethod
    def generate_parametric_data(x_func, y_func, t_range=(-10, 10), points=1000):
        t = symbols('t')
        try:
            fx = lambdify(t, x_func, modules=['numpy'])
            fy = lambdify(t, y_func, modules=['numpy'])
            t_vals = np.linspace(t_range[0], t_range[1], points)
            data = []
            
            for t_val in t_vals:
                try:
                    x_val = float(fx(t_val))
                    y_val = float(fy(t_val))
                    if np.isfinite(x_val) and np.isfinite(y_val):
                        if abs(x_val) < 1e6 and abs(y_val) < 1e6:
                            data.append({"x": round(x_val, 6), "y": round(y_val, 6)})
                except:
                    pass
            
            return data
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error generating parametric data: {str(e)}")

    @staticmethod
    def create_animation_frames(data, options: GraphOptions):
        if not data:
            return [{"data": [], "progress": 1}]
            
        total_frames = min(60, int((options.duration / 1000) * options.frame_rate))
        frames = []
        
        if options.animation_type == "draw":
            frame_size = max(1, len(data) // total_frames)
            for i in range(total_frames):
                end_idx = min((i + 1) * frame_size, len(data))
                frames.append({
                    "data": data[:end_idx],
                    "progress": i / total_frames
                })
        elif options.animation_type == "zoom":
            for i in range(total_frames):
                progress = i / total_frames
                zoom = 0.1 + (1.5 - 0.1) * progress
                scaled_data = [{"x": p["x"] * zoom, "y": p["y"] * zoom} for p in data]
                frames.append({"data": scaled_data, "zoom": zoom, "progress": progress})
        elif options.animation_type == "pulse":
            for i in range(total_frames):
                progress = i / total_frames
                pulse = 1 + 0.3 * math.sin(progress * math.pi * 2)
                pulsed_data = [{"x": p["x"] * pulse, "y": p["y"] * pulse} for p in data]
                frames.append({"data": pulsed_data, "pulse": pulse, "progress": progress})
        else:
            frames.append({"data": data, "progress": 1})
        
        return frames

# API Routes
@api_router.post("/graph/generate")
async def generate_graph(request: GraphRequest):
    try:
        parse_result = GraphEngine.parse_equation(request.equation)
        if not parse_result["success"]:
            raise HTTPException(status_code=400, detail=parse_result["error"])
        
        equation_type = parse_result.get("type", "explicit")
        all_solutions = parse_result.get("all_solutions")
        
        data = GraphEngine.generate_data_points(
            parse_result["expr"], 
            request.options,
            equation_type=equation_type,
            all_solutions=all_solutions
        )
        
        if not data:
            raise HTTPException(
                status_code=400, 
                detail="Could not generate valid data points. Try adjusting the range or check your equation."
            )
        
        animation_frames = GraphEngine.create_animation_frames(data, request.options)
        
        return {
            "success": True,
            "data": {
                "equation": parse_result["equation"],
                "data": data,
                "animationFrames": animation_frames,
                "stats": {
                    "points": len(data),
                    "range": [request.options.range_min, request.options.range_max],
                    "type": equation_type
                }
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.post("/graph/validate")
async def validate_equation(request: ValidateRequest):
    result = GraphEngine.parse_equation(request.equation)
    if 'expr' in result:
        del result['expr']
    if 'all_solutions' in result:
        result['all_solutions'] = [str(s) for s in result['all_solutions']]
    return result

@api_router.get("/graph/creatives")
async def get_creative_equations():
    creatives = [
        {
            "name": "Heart Equation",
            "equation": "(x^2 + y^2 - 1)^3 - x^2*y^3 = 0",
            "display_equation": "Parametric Heart Curve",
            "description": "The classic mathematical heart shape",
            "type": "parametric",
            "x_func": "16*sin(t)**3",
            "y_func": "13*cos(t) - 5*cos(2*t) - 2*cos(3*t) - cos(4*t)"
        },
        {
            "name": "Butterfly Curve",
            "equation": "Parametric butterfly",
            "display_equation": "sin(t)*(e^cos(t) - 2*cos(4t))",
            "description": "Beautiful butterfly-shaped curve",
            "type": "parametric",
            "x_func": "sin(t)*(exp(cos(t)) - 2*cos(4*t) - sin(t/12)**5)",
            "y_func": "cos(t)*(exp(cos(t)) - 2*cos(4*t) - sin(t/12)**5)"
        },
        {
            "name": "Rose Curve",
            "equation": "r = cos(5θ)",
            "display_equation": "r = cos(5θ)",
            "description": "A beautiful 5-petaled rose",
            "type": "parametric",
            "x_func": "cos(5*t)*cos(t)",
            "y_func": "cos(5*t)*sin(t)"
        },
        {
            "name": "Lissajous Curve",
            "equation": "x = sin(3t), y = sin(2t)",
            "display_equation": "x = sin(3t), y = sin(2t)",
            "description": "Classic Lissajous pattern",
            "type": "parametric",
            "x_func": "sin(3*t)",
            "y_func": "sin(2*t)"
        },
        {
            "name": "Infinity Symbol",
            "equation": "(x^2 + y^2)^2 = 2(x^2 - y^2)",
            "display_equation": "Lemniscate of Bernoulli",
            "description": "The mathematical infinity symbol",
            "type": "parametric",
            "x_func": "cos(t)/(1 + sin(t)**2)",
            "y_func": "sin(t)*cos(t)/(1 + sin(t)**2)"
        },
        {
            "name": "Spiral Galaxy",
            "equation": "r = θ",
            "display_equation": "r = θ (Archimedean Spiral)",
            "description": "Spiral pattern like a galaxy",
            "type": "parametric",
            "x_func": "t*cos(t)/5",
            "y_func": "t*sin(t)/5"
        }
    ]
    
    return {"creatives": creatives}

@api_router.post("/graph/creative/{name}")
async def generate_creative_graph(name: str, options: Optional[GraphOptions] = GraphOptions()):
    creatives_response = await get_creative_equations()
    creatives = creatives_response["creatives"]
    
    creative = next((c for c in creatives if c["name"].lower().replace(" ", "-") == name.lower()), None)
    if not creative:
        raise HTTPException(status_code=404, detail="Creative equation not found")
    
    try:
        t = symbols('t')
        x_expr = parse_expr(creative["x_func"], transformations=standard_transformations + (implicit_multiplication_application,))
        y_expr = parse_expr(creative["y_func"], transformations=standard_transformations + (implicit_multiplication_application,))
        
        if creative["name"] == "Spiral Galaxy":
            data = GraphEngine.generate_parametric_data(x_expr, y_expr, t_range=(0, 20), points=options.points)
        else:
            data = GraphEngine.generate_parametric_data(x_expr, y_expr, t_range=(0, 2*np.pi), points=options.points)
        
        animation_frames = GraphEngine.create_animation_frames(data, options)
        
        return {
            "success": True,
            "data": {
                "equation": creative["display_equation"],
                "name": creative["name"],
                "data": data,
                "animationFrames": animation_frames,
                "stats": {
                    "points": len(data),
                    "type": creative["type"]
                }
            }
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()