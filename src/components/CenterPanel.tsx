import GlobeWidget from './GlobeWidget';
import AnalyticsGrid from './AnalyticsGrid';
import { useDashboard } from '../context/DashboardContext';
import { Loader2 } from 'lucide-react';

export default function CenterPanel() {
  const { isQuerying } = useDashboard();

  return (
    <div id="dashboard-content" className="flex-1 h-full flex flex-col p-6 overflow-y-auto relative min-w-0 bg-bg-main custom-scrollbar">
      {/* Top Section with Globe */}
      <div className="flex flex-col items-center justify-center relative min-h-[400px] mb-8">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[400px] h-[400px] rounded-full bg-accent-blue/10 blur-[120px]"></div>
        </div>
        <div className="w-full h-[400px] relative z-10">
          {isQuerying ? (
            <div className="absolute inset-0 flex items-center justify-center bg-bg-main/50 rounded-full z-20 backdrop-blur-sm">
              <Loader2 className="w-10 h-10 animate-spin text-accent-cyan" />
            </div>
          ) : null}
          <GlobeWidget />
        </div>
        <div className="text-center mt-6 z-10">
          <h2 className="text-2xl font-bold text-white mb-2 text-glow-cyan tracking-wide">Global Heatmap</h2>
          <div className="flex items-center justify-center gap-6 text-sm text-gray-400">
            <div className="flex items-center gap-2"><span className="w-3 h-3 bg-[#1E88E5] rounded-sm shadow-[0_0_8px_rgba(30,136,229,0.8)]"></span> Low</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 bg-[#D500F9] rounded-sm shadow-[0_0_8px_rgba(213,0,249,0.8)]"></span> Medium</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 bg-[#FF7A00] rounded-sm shadow-[0_0_8px_rgba(255,122,0,0.8)]"></span> High</div>
          </div>
        </div>
      </div>

      {/* Analytics Grid */}
      <AnalyticsGrid />
    </div>
  );
}
