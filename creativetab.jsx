import React, { useEffect, useState } from 'react';
import { Heart, Loader2, Sparkles } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CreativesTab = ({ onSelect }) => {
  const [creatives, setCreatives] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCreatives();
  }, []);

  const fetchCreatives = async () => {
    try {
      const response = await fetch(`${API}/graph/creatives`);
      const data = await response.json();
      setCreatives(data.creatives || []);
    } catch (error) {
      console.error('Error fetching creatives:', error);
    } finally {
      setLoading(false);
    }
  };

  const getIconForCreative = (name) => {
    const icons = {
      'Heart Equation': '❤️',
      'Butterfly Curve': '🦋',
      'Rose Curve': '🌹',
      'Lissajous Curve': '🌀',
      'Infinity Symbol': '∞',
      'Spiral Galaxy': '🌊'
    };
    return icons[name] || '✨';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-[#E0FF00]" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Sparkles className="text-[#E0FF00]" size={24} />
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight uppercase font-headings text-white">
            Creatives by Sourav
          </h2>
          <Sparkles className="text-[#E0FF00]" size={24} />
        </div>
        <p className="text-[#8A8A8A] font-mono text-sm uppercase tracking-widest">
          Famous Mathematical Equations & Curves
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {creatives.map((creative, index) => (
          <div
            key={index}
            data-testid={`creative-item-${index}`}
            onClick={() => onSelect(creative)}
            className="group cursor-pointer border border-white/10 p-6 hover:border-[#FF007F] hover:shadow-[0_0_30px_rgba(255,0,127,0.4)] transition-all duration-300 bg-[#0D0D0D] rounded-2xl relative overflow-hidden transform hover:-translate-y-1"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#E0FF00]/5 via-transparent to-[#FF007F]/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
            
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-3">
                <span className="text-4xl">{getIconForCreative(creative.name)}</span>
                <span className="text-xs px-2 py-1 bg-[#E0FF00]/20 text-[#E0FF00] font-mono uppercase rounded-lg border border-[#E0FF00]/30">
                  {creative.type}
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-white mb-2 font-headings uppercase tracking-tight">
                {creative.name}
              </h3>
              
              <p className="text-sm text-[#8A8A8A] mb-3 leading-relaxed">
                {creative.description}
              </p>
              
              <div className="bg-[#050505] p-3 rounded-xl border border-white/10">
                <p className="text-xs text-[#39FF14] font-mono break-all">
                  {creative.display_equation}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CreativesTab;