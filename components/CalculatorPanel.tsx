
import React, { useState, useEffect } from 'react';
import { PanelType, CalculatorConfig, CustomTheme } from '../types';

interface Props {
  config: CalculatorConfig;
  themeColor: string;
  isCustom: boolean;
  customTheme: CustomTheme;
  addHistory: (expr: string, res: string) => void;
  memory: number;
  setMemory: React.Dispatch<React.SetStateAction<number>>;
}

export const CalculatorPanel: React.FC<Props> = ({ 
  config, themeColor, isCustom, customTheme, addHistory, memory, setMemory 
}) => {
  const [display, setDisplay] = useState('0');
  const [inputs, setInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    setDisplay('0');
    const initialInputs: Record<string, string> = {};
    switch(config.type) {
      case PanelType.BMI: initialInputs.weightKg = ''; initialInputs.heightCm = ''; break;
      case PanelType.LOAN: initialInputs.principal = ''; initialInputs.ratePercent = ''; initialInputs.years = ''; break;
      case PanelType.FIN_ADVANCED: initialInputs.principal = ''; initialInputs.rate = ''; initialInputs.time = ''; initialInputs.compounds = '12'; break;
      case PanelType.MATRIX: initialInputs.a = ''; initialInputs.b = ''; initialInputs.c = ''; initialInputs.d = ''; break;
      case PanelType.STATS: initialInputs.list = ''; break;
      case PanelType.TIP: initialInputs.bill = ''; initialInputs.tipPercent = ''; initialInputs.people = '1'; break;
      case PanelType.PERCENTAGE: initialInputs.value = ''; initialInputs.percent = ''; break;
    }
    setInputs(initialInputs);
  }, [config.id, config.type]);

  const append = (char: string) => {
    setDisplay(prev => {
      if (prev === '0' && char !== '.') return char;
      if (prev === 'Error' || prev === 'Inf') return char;
      return prev + char;
    });
  };

  const clear = () => setDisplay('0');
  
  const clearEntry = () => {
    setDisplay(prev => {
      const match = prev.match(/(\d+\.?\d*)$/);
      if (match) return prev.slice(0, -match[0].length) || '0';
      return '0';
    });
  };

  const backspace = () => setDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : '0');

  const calculate = () => {
    try {
      const expr = display.replace(/pi/g, Math.PI.toString()).replace(/e/g, Math.E.toString());
      const sanitized = expr.replace(/[^-+*/.0-9()]/g, '');
      // eslint-disable-next-line no-eval
      const res = eval(sanitized);
      const resultStr = String(Number.isFinite(res) ? (Number.isInteger(res) ? res : parseFloat(res.toFixed(8))) : 'Error');
      addHistory(display, resultStr);
      setDisplay(resultStr);
    } catch (e) {
      setDisplay('Error');
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const displayStyles = isCustom 
    ? { backgroundColor: customTheme.display, color: customTheme.text }
    : { backgroundColor: 'rgba(0,0,0,0.2)', color: '#fff' };

  const btnBase = "h-16 rounded-3xl font-black text-xl transition-all active:scale-90 flex items-center justify-center shadow-lg border-b-4 border-black/20 hover:brightness-110";
  const labelBase = "text-[9px] font-black uppercase text-slate-500 mb-2 block tracking-widest";
  const inputBase = "w-full p-4 rounded-2xl bg-black/20 border border-white/5 text-sm focus:ring-4 focus:ring-blue-500/20 outline-none transition-all font-bold text-white";

  const renderDisplay = (size: string = "text-6xl") => (
    <div className={`p-10 text-right ${size} font-mono overflow-x-auto no-scrollbar rounded-[2.5rem] mb-8 h-32 flex items-center justify-end shadow-inner border border-white/5 relative group`} style={displayStyles}>
      <div className="absolute top-4 left-6 text-[10px] font-black uppercase tracking-widest opacity-20">Live Output</div>
      {display}
    </div>
  );

  const renderUnitConverter = () => (
    <div className="p-10">
      {renderDisplay("text-5xl")}
      <div className="grid grid-cols-2 gap-4">
        {[
          { l: 'kg to lb', v: 2.20462, icon: '⚖️' },
          { l: 'lb to kg', v: 0.453592, icon: '📦' },
          { l: 'c to f', action: (v: number) => (v * 1.8 + 32), icon: '🌡️' },
          { l: 'f to c', action: (v: number) => ((v - 32) / 1.8), icon: '❄️' },
          { l: 'km to mi', v: 0.621371, icon: '🚗' },
          { l: 'mi to km', v: 1.60934, icon: '🛣️' },
          { l: 'm to ft', v: 3.28084, icon: '📏' },
          { l: 'ft to m', v: 0.3048, icon: '📐' }
        ].map(u => (
          <button key={u.l} onClick={() => {
              const base = parseFloat(display);
              const res = u.action ? u.action(base).toFixed(2) : (base * (u.v || 1)).toFixed(3);
              addHistory(`${display} ${u.l}`, res);
              setDisplay(res);
            }} className="p-4 bg-slate-800 border border-white/5 rounded-3xl hover:bg-slate-700 transition-all font-black text-[9px] uppercase flex flex-col items-center gap-1 text-slate-400">
            <span className="text-xl">{u.icon}</span>{u.l}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-3 mt-6">
        {['7', '8', '9', 'AC', '4', '5', '6', 'CE', '1', '2', '3', 'DEL', '0', '.'].map(k => (
          <button key={k} onClick={() => k === 'AC' ? clear() : k === 'CE' ? clearEntry() : k === 'DEL' ? backspace() : append(k)} className="h-12 bg-white/5 hover:bg-white/10 rounded-2xl text-xs font-black transition-colors">{k}</button>
        ))}
      </div>
    </div>
  );

  const renderTipSplitter = () => (
    <div className="p-10">
      <div className="space-y-4 mb-8">
        <div><label className={labelBase}>Bill Amount ($)</label><input type="number" value={inputs.bill || ''} onChange={e => handleInputChange('bill', e.target.value)} className={inputBase} /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className={labelBase}>Tip %</label><input type="number" value={inputs.tipPercent || ''} onChange={e => handleInputChange('tipPercent', e.target.value)} className={inputBase} /></div>
          <div><label className={labelBase}>People</label><input type="number" value={inputs.people || '1'} onChange={e => handleInputChange('people', e.target.value)} className={inputBase} /></div>
        </div>
        <button onClick={() => {
          const b = parseFloat(inputs.bill), t = parseFloat(inputs.tipPercent), p = parseInt(inputs.people);
          if (b && p) {
            const total = b * (1 + (t || 0)/100);
            const perPerson = total / p;
            setDisplay(`$${perPerson.toFixed(2)}`);
            addHistory(`Tip: $${b} split by ${p}`, `$${perPerson.toFixed(2)}/each`);
          }
        }} className="w-full py-6 rounded-[2rem] text-white font-black text-xs uppercase" style={isCustom ? {backgroundColor: customTheme.accent} : {backgroundColor: '#10b981'}}>Split Bill</button>
      </div>
      <div className="text-center p-8 bg-black/20 rounded-[2.5rem]">
        <div className="text-[10px] font-black text-slate-500 mb-2">PER PERSON</div>
        <div className="text-6xl font-black text-white">{display}</div>
      </div>
    </div>
  );

  const renderStats = () => (
    <div className="p-10">
      <label className={labelBase}>Dataset (Comma Separated)</label>
      <textarea value={inputs.list || ''} onChange={e => handleInputChange('list', e.target.value)} className={`${inputBase} h-24 mb-6`} placeholder="12, 45, 7, 22..." />
      <div className="grid grid-cols-2 gap-4 mb-6">
        <button onClick={() => {
          const arr = inputs.list.split(',').map(n => parseFloat(n.trim())).filter(n => !isNaN(n));
          if (arr.length) {
            const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
            setDisplay(mean.toFixed(2));
            addHistory(`Mean (${arr.length} items)`, mean.toFixed(2));
          }
        }} className="py-4 bg-slate-800 rounded-2xl text-[10px] font-black uppercase text-white">Mean</button>
        <button onClick={() => {
          const arr = inputs.list.split(',').map(n => parseFloat(n.trim())).filter(n => !isNaN(n));
          if (arr.length) {
            const m = arr.reduce((a, b) => a + b, 0) / arr.length;
            const sd = Math.sqrt(arr.reduce((s, n) => s + Math.pow(n - m, 2), 0) / arr.length);
            setDisplay(sd.toFixed(2));
            addHistory(`SD (${arr.length} items)`, sd.toFixed(2));
          }
        }} className="py-4 bg-slate-800 rounded-2xl text-[10px] font-black uppercase text-white">Std Dev</button>
      </div>
      <div className="text-center p-8 bg-black/20 rounded-[2.5rem]"><div className="text-5xl font-black text-white">{display}</div></div>
    </div>
  );

  switch (config.type) {
    case PanelType.UNIT: return renderUnitConverter();
    case PanelType.TIP: return renderTipSplitter();
    case PanelType.STATS: return renderStats();
    case PanelType.BASIC: return (
      <div className="p-10">
        {renderDisplay()}
        <div className="grid grid-cols-4 gap-4">
          {['AC', 'CE', 'DEL', '/'].map(k => (
             <button key={k} onClick={() => k === 'AC' ? clear() : k === 'CE' ? clearEntry() : k === 'DEL' ? backspace() : append(k)} className={`${btnBase} bg-slate-800 text-slate-400 text-sm`}>{k}</button>
          ))}
          {['7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '(', ')'].map(k => (
            <button key={k} onClick={() => append(k)} className={`${btnBase} ${['*','-','+'].includes(k) ? 'bg-slate-700 text-blue-400' : 'bg-slate-800 text-white'}`}>{k}</button>
          ))}
          <button onClick={calculate} className={`${btnBase} col-span-4 text-white shadow-xl mt-2`} style={isCustom ? {backgroundColor: customTheme.accent} : {backgroundColor: '#3b82f6'}}>=</button>
        </div>
      </div>
    );
    case PanelType.SCIENTIFIC: return (
      <div className="p-10">
        {renderDisplay("text-5xl")}
        <div className="grid grid-cols-4 gap-3">
          {['sin', 'cos', 'tan', 'CE'].map(k => (
             <button key={k} onClick={() => k === 'CE' ? clearEntry() : append(`${k}(`)} className={`${btnBase} bg-slate-800 text-slate-500 text-xs`}>{k}</button>
          ))}
          {['sqrt', 'log', 'ln', '^'].map(k => (
            <button key={k} onClick={() => {
                if (k === 'sqrt') append('Math.sqrt(');
                else if (k === 'log') append('Math.log10(');
                else if (k === 'ln') append('Math.log(');
                else append('**');
              }} className={`${btnBase} bg-slate-800/50 text-slate-400 text-xs`}>{k}</button>
          ))}
          {['/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', 'pi'].map(k => (
            <button key={k} onClick={() => k === 'pi' ? append(Math.PI.toFixed(6)) : append(k)} className={`${btnBase} ${['/','*','-','+'].includes(k) ? 'bg-slate-700 text-blue-400' : 'bg-slate-800 text-white shadow-md'}`}>{k}</button>
          ))}
          <button onClick={clear} className="col-span-2 py-5 rounded-3xl bg-rose-600/10 text-rose-500 font-black text-[10px] uppercase">AC</button>
          <button onClick={calculate} className="col-span-2 py-5 rounded-3xl text-white font-black text-2xl" style={isCustom ? {backgroundColor: customTheme.accent} : {backgroundColor: '#3b82f6'}}>=</button>
        </div>
      </div>
    );
    case PanelType.FIN_ADVANCED: return (
      <div className="p-10">
        <div className="space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div><label className={labelBase}>Principal</label><input type="number" value={inputs.principal || ''} onChange={e => handleInputChange('principal', e.target.value)} className={inputBase} /></div>
            <div><label className={labelBase}>Rate %</label><input type="number" value={inputs.rate || ''} onChange={e => handleInputChange('rate', e.target.value)} className={inputBase} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={labelBase}>Years</label><input type="number" value={inputs.time || ''} onChange={e => handleInputChange('time', e.target.value)} className={inputBase} /></div>
            <div><label className={labelBase}>Comp/Year</label><input type="number" value={inputs.compounds || '12'} onChange={e => handleInputChange('compounds', e.target.value)} className={inputBase} /></div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button onClick={() => {
            const P = parseFloat(inputs.principal), r = parseFloat(inputs.rate)/100, t = parseFloat(inputs.time), n = parseFloat(inputs.compounds);
            if (P && r && t) { const res = (P * Math.pow(1 + r/n, n * t)).toFixed(2); setDisplay(`$${res}`); addHistory(`FV: ${P}`, res); }
          }} className="py-4 bg-blue-600 rounded-2xl text-[10px] font-black uppercase text-white">Future Val</button>
          <button onClick={() => {
            const FV = parseFloat(inputs.principal), r = parseFloat(inputs.rate)/100, t = parseFloat(inputs.time), n = parseFloat(inputs.compounds);
            if (FV && r && t) { const res = (FV / Math.pow(1 + r/n, n * t)).toFixed(2); setDisplay(`$${res}`); addHistory(`PV: ${FV}`, res); }
          }} className="py-4 bg-emerald-600 rounded-2xl text-[10px] font-black uppercase text-white">Present Val</button>
        </div>
        <div className="text-center p-8 bg-black/20 rounded-[2.5rem]"><div className="text-5xl font-black text-white">{display}</div></div>
      </div>
    );
    case PanelType.PERCENTAGE: return (
      <div className="p-10">
        <div className="space-y-4 mb-6">
          <div><label className={labelBase}>Value</label><input type="number" value={inputs.value || ''} onChange={e => handleInputChange('value', e.target.value)} className={inputBase} /></div>
          <div><label className={labelBase}>Percent %</label><input type="number" value={inputs.percent || ''} onChange={e => handleInputChange('percent', e.target.value)} className={inputBase} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button onClick={() => {
            const v = parseFloat(inputs.value), p = parseFloat(inputs.percent);
            if (v && p) { const res = (v * (p/100)).toFixed(2); setDisplay(res); addHistory(`${p}% of ${v}`, res); }
          }} className="py-4 bg-indigo-600 rounded-2xl text-xs font-black text-white">Get %</button>
          <button onClick={() => {
            const v = parseFloat(inputs.value), p = parseFloat(inputs.percent);
            if (v && p) { const res = (v * (1 + p/100)).toFixed(2); setDisplay(res); addHistory(`${v} + ${p}%`, res); }
          }} className="py-4 bg-amber-600 rounded-2xl text-xs font-black text-white">Add %</button>
        </div>
        <div className="text-center p-8 bg-black/20 rounded-[2.5rem] font-black text-5xl text-white">{display}</div>
      </div>
    );
    case PanelType.BMI: return (
      <div className="p-10">
        <div className="space-y-4 mb-8">
          <div><label className={labelBase}>Weight (kg)</label><input type="number" value={inputs.weightKg || ''} onChange={e => handleInputChange('weightKg', e.target.value)} className={inputBase} /></div>
          <div><label className={labelBase}>Height (cm)</label><input type="number" value={inputs.heightCm || ''} onChange={e => handleInputChange('heightCm', e.target.value)} className={inputBase} /></div>
          <button onClick={() => {
            const w = parseFloat(inputs.weightKg), h = parseFloat(inputs.heightCm)/100;
            if (w && h) { const bmi = (w / (h * h)).toFixed(1); setDisplay(bmi); addHistory(`BMI: ${w}kg`, bmi); }
          }} className="w-full py-6 rounded-[2rem] text-white font-black text-xs uppercase" style={isCustom ? {backgroundColor: customTheme.accent} : {backgroundColor: '#3b82f6'}}>Calculate BMI</button>
        </div>
        <div className="text-center p-8 bg-black/20 rounded-[2.5rem] text-6xl font-black text-white">{display}</div>
      </div>
    );
    case PanelType.LOAN: return (
      <div className="p-10">
        <div className="space-y-4 mb-8">
          <div><label className={labelBase}>Principal ($)</label><input type="number" value={inputs.principal || ''} onChange={e => handleInputChange('principal', e.target.value)} className={inputBase} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className={labelBase}>Rate %</label><input type="number" value={inputs.ratePercent || ''} onChange={e => handleInputChange('ratePercent', e.target.value)} className={inputBase} /></div>
            <div><label className={labelBase}>Years</label><input type="number" value={inputs.years || ''} onChange={e => handleInputChange('years', e.target.value)} className={inputBase} /></div>
          </div>
          <button onClick={() => {
            const p = parseFloat(inputs.principal), r = parseFloat(inputs.ratePercent)/100/12, n = parseFloat(inputs.years)*12;
            if (p && r && n) { const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1); setDisplay(`$${emi.toFixed(2)}`); addHistory(`EMI: $${p}`, emi.toFixed(2)); }
          }} className="w-full py-6 rounded-[2rem] text-white font-black text-xs uppercase" style={isCustom ? {backgroundColor: customTheme.accent} : {backgroundColor: '#3b82f6'}}>Calculate EMI</button>
        </div>
        <div className="text-center p-8 bg-black/20 rounded-[2.5rem] text-5xl font-black text-white">{display}</div>
      </div>
    );
    default: return (
      <div className="p-16 text-center">
        <div className="text-8xl font-black mb-12 text-white">{display}</div>
        <div className="grid grid-cols-4 gap-4">
           {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'CE', 'GO'].map(k => (
             <button key={k} onClick={() => {
                if (k === 'CE') clearEntry();
                else if (k === 'GO') {
                  if (config.type === PanelType.FACTORIAL) {
                    const n = parseInt(display); if (n > 170) { setDisplay('Inf'); return; }
                    let f = 1; for (let i = 2; i <= n; i++) f *= i; setDisplay(String(f)); addHistory(`${n}!`, String(f));
                  } else {
                    const r = Math.floor(Math.random() * (parseInt(display) || 100)); setDisplay(String(r)); addHistory(`Rand(0-${display})`, String(r));
                  }
                } else append(k);
              }} className={`${btnBase} ${k === 'GO' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}>{k}</button>
           ))}
        </div>
      </div>
    );
  }
};
