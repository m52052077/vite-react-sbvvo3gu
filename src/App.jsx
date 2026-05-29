import React, { useState } from 'react';
import EmpireSystem from './EmpireSystem.jsx';
import Gradebook from './Gradebook.jsx';

export default function App() {
  const [view, setView] = useState('empire'); // 'empire' 或 'gradebook'

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-900">
      <div className="flex bg-slate-950 p-3 space-x-4 border-b border-slate-800 justify-center">
        <button 
          onClick={() => setView('empire')}
          className={`px-8 py-2 rounded-lg font-bold ${view === 'empire' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-400'}`}
        >🏰 帝國管理中心</button>
        <button 
          onClick={() => setView('gradebook')}
          className={`px-8 py-2 rounded-lg font-bold ${view === 'gradebook' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400'}`}
        >🌌 星際成績終端</button>
      </div>
      <div className="flex-1 overflow-y-auto relative">
  {view === 'empire' ? <EmpireSystem /> : <Gradebook />}
</div>
    </div>
  );
}