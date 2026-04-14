import React, { useState } from 'react';
import '@/App.css';
import GraphCanvas from '@/components/GraphCanvas';
import EquationInput from '@/components/EquationInput';
import AnimationControls from '@/components/AnimationControls';
import CreativesTab from '@/components/CreativesTab';
import { PlayCircle, PauseCircle, Sparkles, LineChart } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [activeTab, setActiveTab] = useState('graph');
  const [graphData, setGraphData] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationType, setAnimationType] = useState('draw');
  const [equation, setEquation] = useState('');
  const [validationMessage, setValidationMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerateGraph = async (eq, options = {}) => {
    setIsLoading(true);
    setValidationMessage({ text: 'Generating graph...', type: 'info' });
    
    try {
      const response = await fetch(`${API}/graph/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equation: eq,
          options: {
            range_min: -10,
            range_max: 10,
            points: 1000,
            animation_type: animationType,
            duration: 2000,
            frame_rate: 60,
            ...options
          }
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        setGraphData(result.data);
        setValidationMessage({ 
          text: `✓ Graph ready! ${result.data.stats.points.toLocaleString()} points`, 
          type: 'success' 
        });
        setIsAnimating(true);
      } else {
        setValidationMessage({ text: result.detail || 'Error generating graph', type: 'error' });
      }
    } catch (error) {
      setValidationMessage({ text: error.message || 'Network error. Please try again.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreativeSelect = async (creative) => {
    setIsLoading(true);
    setValidationMessage({ text: `Loading ${creative.name}...`, type: 'info' });
    
    try {
      const creativeName = creative.name.toLowerCase().replace(/ /g, '-');
      const response = await fetch(`${API}/graph/creative/${creativeName}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          range_min: -10,
          range_max: 10,
          points: 1000,
          animation_type: animationType,
          duration: 2000,
          frame_rate: 60
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        setGraphData(result.data);
        setEquation(result.data.name);
        setValidationMessage({ 
          text: `✓ ${result.data.name} loaded!`, 
          type: 'success' 
        });
        setIsAnimating(true);
        setActiveTab('graph');
      }
    } catch (error) {
      setValidationMessage({ text: 'Error loading creative equation', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E5E5E5] p-4 md:p-6 lg:p-8">
      <div className="max-w-[1600px] mx-auto">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter uppercase font-headings bg-gradient-to-r from-[#E0FF00] via-[#39FF14] to-[#00F3FF] bg-clip-text text-transparent mb-2">
            MathGraph
          </h1>
          <p className="text-base text-[#8A8A8A] tracking-widest uppercase font-mono text-sm">Interactive Mathematical Graphing Calculator</p>
        </header>

        {/* Tabs */}
        <div className="flex border-b border-white/10 mb-6 w-full justify-center gap-4">
          <button
            data-testid="graph-tab"
            onClick={() => setActiveTab('graph')}
            className={`px-6 py-3 font-mono text-sm uppercase transition-all bg-transparent focus:outline-none flex items-center gap-2 rounded-t-lg ${
              activeTab === 'graph'
                ? 'border-b-2 border-[#E0FF00] text-white'
                : 'border-b-2 border-transparent text-[#8A8A8A] hover:text-white'
            }`}
          >
            <LineChart size={16} />
            Graph
          </button>
          <button
            data-testid="creatives-tab"
            onClick={() => setActiveTab('creatives')}
            className={`px-6 py-3 font-mono text-sm uppercase transition-all bg-transparent focus:outline-none flex items-center gap-2 rounded-t-lg ${
              activeTab === 'creatives'
                ? 'border-b-2 border-[#E0FF00] text-white'
                : 'border-b-2 border-transparent text-[#8A8A8A] hover:text-white'
            }`}
          >
            <Sparkles size={16} />
            Creatives by Sourav
          </button>
        </div>

        {/* Content */}
        {activeTab === 'graph' ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="col-span-1 flex flex-col gap-6">
              <EquationInput
                equation={equation}
                setEquation={setEquation}
                onGenerate={handleGenerateGraph}
                validationMessage={validationMessage}
                isLoading={isLoading}
              />
              <AnimationControls
                isAnimating={isAnimating}
                setIsAnimating={setIsAnimating}
                animationType={animationType}
                setAnimationType={setAnimationType}
              />
            </div>

            {/* Main Canvas */}
            <div className="col-span-1 lg:col-span-3">
              <GraphCanvas
                graphData={graphData}
                isAnimating={isAnimating}
                animationType={animationType}
              />
            </div>
          </div>
        ) : (
          <CreativesTab onSelect={handleCreativeSelect} />
        )}
      </div>
    </div>
  );
}

export default App;