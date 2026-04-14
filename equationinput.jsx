import React from 'react';
import { Calculator, Zap } from 'lucide-react';

const EquationInput = ({ equation, setEquation, onGenerate, validationMessage, isLoading }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (equation.trim()) {
      onGenerate(equation.trim());
    }
  };

  const exampleEquations = [
    'sin(x)',
    'x^2',
    'cos(x)',
    'x^3',
    'tan(x)',
    'sqrt(x)',
    'log(x)',
    'sin(x) + cos(x)',
    'x*sin(x)',
    'e^x',
    'x^2 + y^2 = 25',
    '1/x'
  ];

  const loadExample = (eq) => {
    setEquation(eq);
    onGenerate(eq);
  };

  return (
    <div className="bg-[#0D0D0D] border border-white/10 p-6 rounded-2xl relative overflow-hidden shadow-[0_0_30px_rgba(57,255,20,0.05)]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#00F3FF]/5 to-transparent opacity-20 pointer-events-none rounded-2xl" />
      
      <div className="relative z-10">
        <div className="mb-4">
          <label className="text-xs tracking-[0.2em] uppercase text-[#8A8A8A] block mb-2">
            Enter Equation
          </label>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              data-testid="equation-input"
              type="text"
              value={equation}
              onChange={(e) => setEquation(e.target.value)}
              placeholder="sin(x), x^2, x^2+y^2=1..."
              className="bg-[#050505] border border-[#39FF14]/50 text-[#39FF14] font-mono p-4 w-full rounded-xl focus:outline-none focus:border-[#39FF14] focus:ring-1 focus:ring-[#39FF14] focus:shadow-[0_0_15px_rgba(57,255,20,0.3)] placeholder-[#39FF14]/30 transition-all"
              disabled={isLoading}
            />
            <button
              data-testid="generate-graph-btn"
              type="submit"
              disabled={isLoading}
              className="bg-gradient-to-r from-[#E0FF00] to-[#39FF14] text-[#000000] font-bold uppercase tracking-widest px-6 py-3 rounded-xl hover:shadow-[0_0_25px_rgba(224,255,0,0.6)] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#E0FF00]/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transform hover:-translate-y-0.5"
            >
              <Calculator size={18} />
              {isLoading ? 'Generating...' : 'Graph It!'}
            </button>
          </form>
        </div>

        {validationMessage.text && (
          <div
            data-testid="validation-message"
            className={`p-3 rounded-xl border text-sm font-mono mt-4 ${
              validationMessage.type === 'success'
                ? 'bg-[#39FF14]/10 border-[#39FF14] text-[#39FF14]'
                : validationMessage.type === 'error'
                ? 'bg-[#FF007F]/10 border-[#FF007F] text-[#FF007F]'
                : 'bg-[#00F3FF]/10 border-[#00F3FF] text-[#00F3FF]'
            }`}
          >
            {validationMessage.text}
          </div>
        )}

        <div className="mt-6">
          <p className="text-xs tracking-[0.2em] uppercase text-[#8A8A8A] mb-3 flex items-center gap-2">
            <Zap size={12} className="text-[#E0FF00]" />
            Quick Examples
          </p>
          <div className="grid grid-cols-2 gap-2">
            {exampleEquations.map((eq, index) => (
              <button
                key={index}
                data-testid={`example-equation-${index}`}
                onClick={() => loadExample(eq)}
                className="bg-transparent border border-white/20 text-white font-mono text-xs px-3 py-2 rounded-lg hover:border-[#E0FF00]/50 hover:bg-[#E0FF00]/5 hover:text-[#E0FF00] transition-all focus:outline-none focus:ring-2 focus:ring-white/20 text-left transform hover:-translate-y-0.5"
                disabled={isLoading}
              >
                {eq}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquationInput;