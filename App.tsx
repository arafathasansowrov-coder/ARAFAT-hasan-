
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CalculatorPanel } from './components/CalculatorPanel';
import { PanelType, HistoryItem, CustomTheme } from './types';
import { PANELS_CONFIG } from './constants';
import { GoogleGenAI } from "@google/genai";

const THEMES = {
  light: { bg: 'bg-slate-50', card: 'bg-white', text: 'text-slate-900', accent: 'indigo', display: 'bg-slate-100', border: 'border-slate-200' },
  dark: { bg: 'bg-slate-950', card: 'bg-slate-900', text: 'text-slate-50', accent: 'blue', display: 'bg-slate-800', border: 'border-slate-700' },
  highContrast: { bg: 'bg-black', card: 'bg-black', text: 'text-white', accent: 'amber', display: 'bg-zinc-900', border: 'border-white' }
};

const App: React.FC = () => {
  const [currentPanelIndex, setCurrentPanelIndex] = useState(0);
  const [themeName, setThemeName] = useState<keyof typeof THEMES>('dark');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [memory, setMemory] = useState<number>(0);
  const [showHistory, setShowHistory] = useState(true);
  const [isCustom, setIsCustom] = useState(false);
  const [customColors, setCustomColors] = useState<CustomTheme>({
    bg: '#020617', card: '#0f172a', text: '#f8fafc', accent: '#3b82f6', display: '#1e293b'
  });

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [aiImage, setAiImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTheme = THEMES[themeName];

  const nextPanel = () => setCurrentPanelIndex((prev) => (prev + 1) % PANELS_CONFIG.length);
  const prevPanel = () => setCurrentPanelIndex((prev) => (prev - 1 + PANELS_CONFIG.length) % PANELS_CONFIG.length);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') nextPanel();
    if (e.key === 'ArrowLeft') prevPanel();
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const addHistory = (expression: string, result: string) => {
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      expression,
      result,
      timestamp: Date.now()
    };
    setHistory(prev => [newItem, ...prev].slice(0, 50));
  };

  const clearHistory = () => {
    if (window.confirm("Clear all calculation history?")) {
      setHistory([]);
    }
  };

  const runAiTask = async (mode: 'fast' | 'think' | 'search' | 'image') => {
    if (!aiPrompt && mode !== 'image') return;
    setAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      let response;

      if (mode === 'fast') {
        response = await ai.models.generateContent({
          model: 'gemini-flash-lite-latest',
          contents: aiPrompt,
        });
        setAiResult(response.text || '');
      } else if (mode === 'think') {
        response = await ai.models.generateContent({
          model: 'gemini-3-pro-preview',
          contents: aiPrompt,
          config: { thinkingConfig: { thinkingBudget: 32768 } }
        });
        setAiResult(response.text || '');
      } else if (mode === 'search') {
        response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: aiPrompt,
          config: { tools: [{ googleSearch: {} }] }
        });
        setAiResult(response.text || '');
      } else if (mode === 'image' && aiImage) {
        const base64Data = aiImage.split(',')[1];
        response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [
              { inlineData: { data: base64Data, mimeType: 'image/png' } },
              { text: aiPrompt || 'apply cinematic lighting' }
            ]
          }
        });
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            setAiImage(`data:image/png;base64,${part.inlineData.data}`);
          } else if (part.text) {
            setAiResult(part.text);
          }
        }
      }
    } catch (err) {
      console.error(err);
      setAiResult("Assistant error. Please check your prompt or project billing.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAiImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const currentPanel = PANELS_CONFIG[currentPanelIndex];

  return (
    <div 
      className={`min-h-screen flex flex-col items-center py-8 px-4 transition-all duration-500 ${isCustom ? '' : activeTheme.bg}`}
      style={isCustom ? { backgroundColor: customColors.bg, color: customColors.text } : {}}
    >
      <header className="mb-8 text-center max-w-4xl w-full">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20`}>
             <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
          </div>
          <h1 className={`text-4xl font-black tracking-tighter ${isCustom ? '' : activeTheme.text}`}>
            Super OmniCalc <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Pro</span>
          </h1>
        </div>
        
        <section className={`mt-6 p-4 rounded-3xl border shadow-xl flex flex-col items-center gap-4 ${isCustom ? '' : activeTheme.card + ' ' + activeTheme.border}`} style={isCustom ? { backgroundColor: customColors.card, borderColor: customColors.accent + '33' } : {}}>
          <div className="flex flex-wrap gap-2 justify-center">
            {Object.keys(THEMES).map((name) => (
              <button
                key={name}
                onClick={() => { setIsCustom(false); setThemeName(name as any); }}
                className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${themeName === name && !isCustom ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/40' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50'}`}
              >
                {name}
              </button>
            ))}
            <button
              onClick={() => setIsCustom(true)}
              className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${isCustom ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/40' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50'}`}
            >
              Custom
            </button>
          </div>

          {isCustom && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 w-full mt-2 p-5 border-t border-white/5 bg-black/20 rounded-2xl">
              {Object.entries(customColors).map(([key, value]) => (
                <div key={key} className="flex flex-col items-center gap-2">
                  <label className="text-[8px] font-black uppercase text-slate-500 tracking-tighter">{key}</label>
                  <div className="relative w-10 h-10">
                    <input 
                      type="color" 
                      value={value} 
                      onChange={e => setCustomColors({...customColors, [key]: e.target.value})} 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="w-full h-full rounded-full border-2 border-white/10" style={{backgroundColor: value}}></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Calculator */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div 
            className={`rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] overflow-hidden border transition-all ${isCustom ? '' : activeTheme.card + ' ' + activeTheme.border}`}
            style={isCustom ? { backgroundColor: customColors.card, borderColor: customColors.accent + '44' } : {}}
          >
            <div 
              className={`p-10 flex flex-col gap-1 transition-all duration-300 relative overflow-hidden`}
              style={isCustom ? { backgroundColor: customColors.accent, color: '#fff' } : { backgroundColor: `var(--tw-bg-opacity, 1) ${activeTheme.accent === 'indigo' ? '#4f46e5' : activeTheme.accent === 'blue' ? '#2563eb' : '#d97706'}`, color: '#fff' }}
            >
              {/* Decorative glass elements */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-black/10 rounded-full blur-2xl"></div>

              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] opacity-80 relative z-10">
                <span>Module {currentPanelIndex + 1} of {PANELS_CONFIG.length}</span>
                <span className="bg-black/20 backdrop-blur-md px-3 py-1 rounded-full">Pro Edition</span>
              </div>
              <h2 className="text-4xl font-black relative z-10 tracking-tight">{currentPanel.name}</h2>
              <p className="text-sm opacity-70 relative z-10 font-medium">{currentPanel.description}</p>
            </div>

            <div className="flex justify-between px-10 py-5 bg-black/20 backdrop-blur-sm border-b border-white/5 items-center">
              <button onClick={prevPanel} className="p-3 rounded-2xl hover:bg-white/5 transition-all active:scale-90 bg-white/5">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <div className="flex gap-8 items-center text-[10px] font-black tracking-[0.3em] text-slate-500">
                 <button onClick={() => setMemory(0)} className="hover:text-red-400 transition-colors py-2 px-3 hover:bg-red-400/10 rounded-lg">MC</button>
                 <button onClick={() => alert(`Active Memory: ${memory}`)} className="hover:text-blue-400 transition-colors py-2 px-3 hover:bg-blue-400/10 rounded-lg">MR</button>
                 <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5">
                    <div className={`w-2 h-2 rounded-full ${memory !== 0 ? "bg-blue-500 shadow-[0_0_10px_#3b82f6]" : "bg-slate-700"}`}></div>
                    <span className={memory !== 0 ? "text-blue-400" : ""}>ACTIVE MEM</span>
                 </div>
              </div>
              <button onClick={nextPanel} className="p-3 rounded-2xl hover:bg-white/5 transition-all active:scale-90 bg-white/5">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>

            <CalculatorPanel 
              config={currentPanel} 
              themeColor={activeTheme.accent} 
              isCustom={isCustom}
              customTheme={customColors}
              addHistory={addHistory}
              memory={memory}
              setMemory={setMemory}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          {/* AI Interface */}
          <div className={`rounded-[2.5rem] shadow-2xl p-8 border transition-all ${isCustom ? '' : activeTheme.card + ' ' + activeTheme.border}`} style={isCustom ? { backgroundColor: customColors.card } : {}}>
            <h3 className="font-black uppercase text-[10px] text-slate-500 mb-6 flex items-center gap-3 tracking-[0.2em]">
              <div className="w-3 h-3 bg-gradient-to-tr from-cyan-400 to-blue-500 rounded-full animate-pulse shadow-lg shadow-cyan-500/50"></div>
              AI Neural Link
            </h3>
            <div className="relative group">
              <textarea 
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Ex: 'Integrate x^2 from 0 to 5' or 'Solve for x: 2x+5=15'"
                className="w-full bg-black/20 border border-white/5 rounded-3xl p-5 text-sm min-h-[140px] mb-6 outline-none focus:ring-4 focus:ring-blue-500/20 transition-all resize-none font-medium placeholder:text-slate-600"
              />
              {aiPrompt && (
                <button onClick={() => setAiPrompt('')} className="absolute top-4 right-4 p-2 text-slate-600 hover:text-white transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button onClick={() => runAiTask('fast')} disabled={aiLoading} className="py-4 bg-slate-800/50 hover:bg-slate-700/50 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50">Fast</button>
              <button onClick={() => runAiTask('think')} disabled={aiLoading} className="py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/30 transition-all disabled:opacity-50">Deep</button>
              <button onClick={() => runAiTask('search')} disabled={aiLoading} className="py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/30 transition-all disabled:opacity-50">Search</button>
              <button onClick={() => fileInputRef.current?.click()} className="py-4 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-rose-500/30 transition-all">Visual</button>
            </div>

            <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />

            {aiImage && (
              <div className="mb-6 relative group rounded-3xl overflow-hidden border-2 border-dashed border-white/10 p-2">
                <img src={aiImage} alt="AI target" className="w-full h-48 object-cover rounded-2xl shadow-2xl" />
                <button 
                  onClick={() => runAiTask('image')} 
                  disabled={aiLoading} 
                  className="absolute inset-2 bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-all rounded-2xl flex flex-col items-center justify-center gap-3 backdrop-blur-md"
                >
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Process Matrix</span>
                </button>
                <button onClick={() => setAiImage(null)} className="absolute top-4 right-4 bg-red-500 text-white w-8 h-8 rounded-full text-sm shadow-xl flex items-center justify-center hover:scale-110 transition-transform">✕</button>
              </div>
            )}

            {aiLoading && (
              <div className="flex items-center justify-center gap-4 p-6 bg-blue-500/10 rounded-3xl mb-6 animate-pulse">
                <div className="w-5 h-5 border-3 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs font-black text-blue-400 tracking-widest">CALCULATING...</span>
              </div>
            )}
            
            {aiResult && !aiLoading && (
              <div className="p-6 bg-black/40 border border-white/5 rounded-3xl text-[13px] leading-relaxed text-slate-300 whitespace-pre-wrap max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
                {aiResult}
              </div>
            )}
          </div>

          {/* Persistent History Panel */}
          <div className={`rounded-[2.5rem] shadow-2xl p-8 border transition-all flex flex-col ${isCustom ? '' : activeTheme.card + ' ' + activeTheme.border}`} style={isCustom ? { backgroundColor: customColors.card } : {}}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black uppercase text-[10px] text-slate-500 tracking-[0.2em]">System Log</h3>
              <button 
                onClick={clearHistory}
                disabled={history.length === 0}
                className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:text-rose-400 transition-colors disabled:opacity-20"
              >
                Clear Log
              </button>
            </div>
            
            <div className="h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/5 pr-2">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-10">
                  <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <p className="text-[10px] uppercase font-black tracking-widest">Awaiting Input</p>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {history.map(item => (
                    <div key={item.id} className="group flex flex-col items-end border-r-2 border-white/5 pr-6 hover:border-blue-500 transition-all">
                      <div className="text-[10px] text-slate-500 font-mono mb-1">{item.expression}</div>
                      <div className="text-xl font-black text-slate-200 group-hover:text-blue-400 transition-colors">
                        <span className="text-slate-600 mr-2 text-xs">=</span>
                        {item.result}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      <footer className="mt-20 text-slate-600 text-[9px] font-black uppercase tracking-[0.5em] text-center max-w-lg">
        Architected with Gemini 3 Pro Inference Engine • System V4.2.0 • 2024
      </footer>
    </div>
  );
};

export default App;
