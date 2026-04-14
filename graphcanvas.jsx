import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const GraphCanvas = ({ graphData, isAnimating, animationType }) => {
  const svgRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [currentFrame, setCurrentFrame] = useState(0);

  useEffect(() => {
    const updateDimensions = () => {
      if (svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: 600 });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    if (!isAnimating || !graphData?.animationFrames) return;

    let frameIndex = 0;
    const interval = setInterval(() => {
      frameIndex = (frameIndex + 1) % graphData.animationFrames.length;
      setCurrentFrame(frameIndex);
    }, 50);

    return () => clearInterval(interval);
  }, [isAnimating, graphData]);

  const mapX = (x, width) => {
    const scale = width / 24;
    return x * scale + width / 2;
  };

  const mapY = (y, height) => {
    const scale = height / 24;
    return height / 2 - y * scale;
  };

  const renderGrid = () => {
    const { width, height } = dimensions;
    const gridLines = [];
    const gridSize = 40;

    // Vertical lines
    for (let x = 0; x < width; x += gridSize) {
      gridLines.push(
        <line
          key={`v-${x}`}
          x1={x}
          y1={0}
          x2={x}
          y2={height}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="1"
        />
      );
    }

    // Horizontal lines
    for (let y = 0; y < height; y += gridSize) {
      gridLines.push(
        <line
          key={`h-${y}`}
          x1={0}
          y1={y}
          x2={width}
          y2={y}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="1"
        />
      );
    }

    // Axes
    gridLines.push(
      <line
        key="axis-x"
        x1={0}
        y1={height / 2}
        x2={width}
        y2={height / 2}
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="2"
      />,
      <line
        key="axis-y"
        x1={width / 2}
        y1={0}
        x2={width / 2}
        y2={height}
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="2"
      />
    );

    return gridLines;
  };

  const renderPath = () => {
    if (!graphData?.data) return null;

    const { width, height } = dimensions;
    let dataToRender = graphData.data;

    if (isAnimating && graphData.animationFrames && graphData.animationFrames[currentFrame]) {
      dataToRender = graphData.animationFrames[currentFrame].data;
    }

    if (!dataToRender || dataToRender.length === 0) return null;

    const pathData = dataToRender
      .map((point, index) => {
        const x = mapX(point.x, width);
        const y = mapY(point.y, height);
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');

    return (
      <motion.path
        d={pathData}
        stroke="#39FF14"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="drop-shadow(0 0 8px #39FF14)"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ 
          pathLength: 1, 
          opacity: 1,
        }}
        transition={{ duration: 2, ease: "easeOut" }}
      />
    );
  };

  return (
    <div className="bg-[#0D0D0D] border border-white/10 p-6 rounded-2xl relative overflow-hidden h-full shadow-[0_0_30px_rgba(57,255,20,0.1)]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#00F3FF]/5 to-transparent opacity-20 pointer-events-none rounded-2xl" />
      
      <div className="relative z-10">
        <div className="mb-4">
          <p className="text-xs tracking-[0.2em] uppercase text-[#8A8A8A] mb-1">Graph Output</p>
          {graphData && (
            <p className="text-sm text-[#39FF14] font-mono">
              {graphData.equation || graphData.name}
            </p>
          )}
        </div>

        <svg
          ref={svgRef}
          data-testid="graph-canvas"
          width="100%"
          height="600"
          className="bg-[#050505] rounded-xl"
          style={{ maxWidth: '100%' }}
        >
          {renderGrid()}
          {renderPath()}
        </svg>

        {!graphData && (
          <div className="absolute inset-0 flex items-center justify-center text-[#8A8A8A] font-mono text-sm">
            Enter an equation to begin
          </div>
        )}
      </div>
    </div>
  );
};

export default GraphCanvas;