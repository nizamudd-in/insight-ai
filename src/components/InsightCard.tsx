import React from 'react';
import { Bot } from 'lucide-react';

interface InsightCardProps {
  insight: string;
}

export default function InsightCard({ insight }: InsightCardProps) {
  return (
    <div className="bg-bg-card border border-white/10 rounded-2xl p-5 flex flex-col relative overflow-hidden transition-all hover:border-white/20 hover:shadow-[0_0_15px_rgba(0,229,255,0.05)] group">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 rounded-full bg-accent-cyan/20 flex items-center justify-center shrink-0 border border-accent-cyan/50">
          <Bot className="w-5 h-5 text-accent-cyan" />
        </div>
        <h3 className="text-sm font-semibold text-gray-300 tracking-wide">AI Insight</h3>
      </div>
      <p className="text-sm text-gray-400 leading-relaxed">
        {insight}
      </p>
      {/* Subtle background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent-cyan/5 rounded-full blur-2xl group-hover:bg-accent-cyan/10 transition-colors pointer-events-none"></div>
    </div>
  );
}
