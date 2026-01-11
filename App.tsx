
import React, { useState, useRef } from 'react';
import { analyzeEliteLevel, generateBatemanBackground } from './services/geminiService';
import { ReportState } from './types';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [report, setReport] = useState<ReportState>({
    analysis: null,
    backgroundImage: null,
    loading: false,
    error: null,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async () => {
    if (!input && !image) return;

    setReport(prev => ({ ...prev, loading: true, error: null }));
    try {
      const [analysis, bg] = await Promise.all([
        analyzeEliteLevel(input, image || undefined),
        generateBatemanBackground()
      ]);
      setReport({
        analysis,
        backgroundImage: bg,
        loading: false,
        error: null
      });
    } catch (err: any) {
      setReport(prev => ({ 
        ...prev, 
        loading: false, 
        error: err.message.includes("404") ? "Requested entity was not found. Please try again or re-select API Key." : "The system failed to reach perfection. Try again." 
      }));
    }
  };

  const reset = () => {
    setReport({ analysis: null, backgroundImage: null, loading: false, error: null });
    setInput('');
    setImage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center p-4 md:p-8">
      {/* Landing View */}
      {!report.analysis && (
        <div className="max-w-xl w-full text-center space-y-6 animate-fade-in mt-12 md:mt-24">
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-white uppercase italic">
            THE BATEMAN REPORT
          </h1>
          <p className="text-zinc-500 font-medium tracking-widest text-sm uppercase">
            Professional Aesthetic Evaluation
          </p>

          <div className="bg-zinc-900 border border-zinc-800 p-6 space-y-4 rounded-sm shadow-2xl">
            <textarea
              className="w-full bg-black border border-zinc-800 text-zinc-300 p-4 font-mono text-sm focus:outline-none focus:border-zinc-500 transition-colors resize-none"
              placeholder="Describe your morning routine, your workspace, or your latest purchase..."
              rows={4}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />

            <div className="flex flex-col md:flex-row gap-4">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 py-3 text-xs font-bold tracking-widest uppercase transition-all border border-zinc-700"
              >
                {image ? 'Image Attached' : 'Attach Visual Order'}
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                className="hidden" 
                accept="image/*" 
              />
              
              <button
                disabled={report.loading}
                onClick={runAnalysis}
                className="flex-1 bg-white hover:bg-zinc-200 text-black py-3 text-xs font-black tracking-widest uppercase transition-all disabled:opacity-50"
              >
                {report.loading ? 'Analyzing...' : 'Execute Evaluation'}
              </button>
            </div>
          </div>
          
          {report.error && (
            <div className="text-red-500 text-xs font-mono bg-red-950/20 border border-red-900 p-3">
              {report.error}
            </div>
          )}
        </div>
      )}

      {/* Long-form Dossier View */}
      {report.analysis && report.backgroundImage && (
        <div className="w-full max-w-4xl animate-fade-in">
          {/* Background Layer */}
          <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
            <img 
              src={report.backgroundImage} 
              className="w-full h-full object-cover opacity-20 grayscale" 
              alt="Background Decoration" 
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black"></div>
          </div>

          {/* Report Content */}
          <div className="relative z-10 bg-zinc-900/40 backdrop-blur-xl border border-zinc-800 shadow-[0_0_100px_rgba(0,0,0,0.5)] mb-24 overflow-hidden">
            {/* Dossier Header */}
            <div className="p-8 md:p-12 border-b border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 border border-white flex items-center justify-center font-black text-xs text-white">P&P</div>
                  <span className="text-[10px] tracking-[0.4em] text-zinc-500 font-bold uppercase">Pierce & Pierce Dossier</span>
                </div>
                <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter italic uppercase">The Analysis</h2>
              </div>
              <div className="text-right">
                <div className="text-[10px] tracking-[0.2em] text-zinc-500 font-mono uppercase">Reference: {Math.random().toString(36).substr(2, 9).toUpperCase()}</div>
                <div className="text-[10px] tracking-[0.2em] text-zinc-500 font-mono uppercase">Date: {new Date().toLocaleDateString()}</div>
                <button 
                  onClick={reset}
                  className="mt-4 px-4 py-1 border border-zinc-700 text-zinc-500 hover:text-white hover:border-white text-[8px] tracking-[0.3em] font-bold uppercase transition-all"
                >
                  New Case
                </button>
              </div>
            </div>

            <div className="p-8 md:p-12 space-y-16">
              {/* Score Section */}
              <section className="flex flex-col md:flex-row gap-12 items-start">
                <div className="w-full md:w-1/3">
                  <span className="block text-[10px] tracking-widest text-zinc-500 font-bold uppercase mb-4 underline decoration-zinc-700 underline-offset-8">Status: Final Score</span>
                  <div className="flex items-center gap-4">
                    <span className="text-8xl md:text-9xl font-black text-white tabular-nums tracking-tighter">{report.analysis.score}</span>
                    <span className="text-zinc-600 font-black text-2xl">/100</span>
                  </div>
                </div>
                <div className="w-full md:w-2/3 space-y-4">
                   <div className="p-1 rotate-1 inline-block bg-zinc-800/50">
                    <div className="border border-zinc-700 px-6 py-10 bg-zinc-900 shadow-xl">
                      <p className="text-xl md:text-2xl leading-relaxed text-zinc-100 font-serif italic text-center">
                        "{report.analysis.critique}"
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Prescription Section */}
              <section className="space-y-8">
                <div className="border-t border-zinc-800 pt-12">
                  <span className="block text-[10px] tracking-widest text-zinc-500 font-bold uppercase mb-8">Professional Regimen & Prescription</span>
                  <div className="prose prose-invert max-w-none">
                    <p className="text-lg md:text-xl text-zinc-300 font-mono tracking-tight leading-relaxed whitespace-pre-wrap">
                      {report.analysis.prescription}
                    </p>
                  </div>
                </div>
              </section>

              {/* Aesthetic Visuals (Business Card) */}
              <section className="flex justify-center pt-12 border-t border-zinc-800">
                <div className="w-72 h-44 border border-zinc-600 p-1 shadow-2xl bg-zinc-100">
                  <div className="w-full h-full border border-zinc-200 flex flex-col justify-between p-6 bg-white text-zinc-900 shadow-inner">
                    <div className="text-[9px] font-serif text-zinc-400 space-y-0.5 uppercase tracking-widest">
                      <p className="font-bold">Pierce & Pierce</p>
                      <p>Mergers & Acquisitions</p>
                    </div>
                    <div className="text-center font-serif tracking-[0.4em] text-sm text-zinc-800 font-black">
                      PATRICK BATEMAN
                    </div>
                    <div className="text-[9px] font-serif text-zinc-400 text-right uppercase tracking-widest">
                      Vice President
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Footer Action */}
            <div className="p-8 md:p-12 bg-black/40 border-t border-zinc-800 flex justify-center">
              <button 
                onClick={reset}
                className="px-12 py-4 border border-zinc-500 text-zinc-300 hover:text-black hover:bg-white text-xs tracking-[0.5em] font-black uppercase transition-all"
              >
                Return to Routine
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {report.loading && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center space-y-6">
          <div className="w-12 h-12 border-2 border-zinc-800 border-t-white rounded-full animate-spin"></div>
          <p className="text-xs tracking-[0.5em] text-zinc-500 uppercase font-bold animate-pulse">
            Executing Evaluation...
          </p>
        </div>
      )}
    </div>
  );
};

export default App;
