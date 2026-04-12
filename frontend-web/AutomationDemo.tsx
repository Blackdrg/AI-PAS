'use client';

import React, { useState } from 'react';

export default function AutomationDemo() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAutomate = async () => {
    if (!input.trim()) return;
    
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/automation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: input }),
      });
      
      const data = await response.json();
      setResult(data.message || JSON.stringify(data, null, 2));
    } catch (error) {
      setResult('Error: Failed to process automation task.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900/80 p-8 rounded-2xl border border-slate-800 shadow-2xl backdrop-blur-md relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500" />
      <div className="flex flex-col gap-6">
        <label htmlFor="task-input" className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
          Enter a business task
        </label>
        <textarea
          id="task-input"
          className="w-full p-5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none h-40 resize-none transition-all text-lg"
          placeholder="e.g., &quot;Draft a reply to a customer asking for a refund&quot;"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        
        <button
          onClick={handleAutomate}
          disabled={loading || !input.trim()}
          className="self-end px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20 transform hover:-translate-y-0.5"
        >
          {loading ? (
            <>Processing...</>
          ) : (
            <>Run Automation 🚀</>
          )}
        </button>

        {result && (
          <div className="mt-6 p-6 bg-slate-950 rounded-xl border border-slate-800 animate-in fade-in slide-in-from-bottom-4 shadow-inner">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Automation Result</h4>
            <pre className="text-emerald-400 whitespace-pre-wrap font-mono text-sm leading-relaxed">{result}</pre>
          </div>
        )}
      </div>
    </div>
  );
}