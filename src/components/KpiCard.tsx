import React from 'react';

interface KpiCardProps {
  key?: React.Key;
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: string | number;
    isPositive: boolean;
  };
  icon?: React.ReactNode;
}

export default function KpiCard({ title, value, subtitle, trend, icon }: KpiCardProps) {
  return (
    <div className="bg-bg-card border border-white/10 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-white/20 hover:shadow-[0_0_15px_rgba(0,229,255,0.1)] group">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{title}</h3>
        {icon && <div className="text-accent-cyan opacity-70 group-hover:opacity-100 transition-opacity">{icon}</div>}
      </div>
      
      <div>
        <div className="text-3xl font-bold text-white mb-1">{value}</div>
        <div className="flex items-center gap-2 text-xs">
          {trend && (
            <span className={`font-medium ${trend.isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
              {trend.isPositive ? '+' : ''}{trend.value}
            </span>
          )}
          {subtitle && <span className="text-gray-500">{subtitle}</span>}
        </div>
      </div>
      
      {/* Subtle background glow */}
      <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-accent-cyan/5 rounded-full blur-2xl group-hover:bg-accent-cyan/10 transition-colors"></div>
    </div>
  );
}
