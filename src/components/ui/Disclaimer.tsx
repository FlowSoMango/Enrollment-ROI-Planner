'use client';

import { AlertTriangle } from 'lucide-react';

export default function Disclaimer() {
  return (
    <div className="flex items-start gap-3 px-4 py-3 bg-gold-500/10 border border-gold-500/30 rounded-xl">
      <AlertTriangle className="w-5 h-5 text-gold-400 flex-shrink-0 mt-0.5" />
      <p className="text-sm text-gold-300">
        <span className="font-semibold">Model-based estimates</span> — These calculations 
        represent projections based on your assumptions, not guaranteed revenue. 
        Actual results may vary.
      </p>
    </div>
  );
}
