import { MessageSquare, Database, TrendingUp, Package, Zap, FileDown } from 'lucide-react';
import { useDashboard } from '../context/DashboardContext';
import CsvUploader from './CsvUploader';
import InsightCard from './InsightCard';
import html2pdf from 'html2pdf.js';

export default function Sidebar() {
  const { data, insight } = useDashboard();

  const totalRevenue = data 
    ? data.reduce((sum, item) => sum + (Number(item.revenue) || 0), 0)
    : 12400000;

  const unitsSold = data
    ? data.reduce((sum, item) => sum + (Number(item.units) || 0), 0) || 84205
    : 84205;

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
    return `$${value}`;
  };

  const generateReport = () => {
    const element = document.getElementById('dashboard-content');
    if (!element) return;

    const opt = {
      margin: 0.5,
      filename: 'Business_Analysis_Report.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'landscape' }
    };

    // Add a temporary class to fix styling for PDF if needed
    element.classList.add('pdf-export-mode');
    
    html2pdf().set(opt).from(element).save().then(() => {
      element.classList.remove('pdf-export-mode');
    });
  };

  return (
    <div className="w-72 h-full bg-bg-main border-r border-white/10 p-5 flex flex-col gap-6 overflow-y-auto shrink-0 custom-scrollbar">
      <div className="flex items-center gap-3 text-2xl font-bold text-accent-cyan text-glow-cyan mb-2">
        <Zap className="w-8 h-8" />
        InsightAI
      </div>

      <button onClick={generateReport} className="w-full py-3 px-4 bg-accent-blue/10 border border-accent-blue/50 text-accent-cyan rounded-xl flex items-center justify-center gap-2 hover:bg-accent-blue/20 hover:border-accent-cyan transition-all glow-blue group">
        <FileDown className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
        <span className="font-medium tracking-wide">Generate Report</span>
      </button>

      <div className="flex flex-col gap-4 mt-2">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Key Metrics</h3>
        <div className="bg-bg-card p-4 rounded-xl border border-white/5 hover:border-white/10 transition-colors relative overflow-hidden group">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <TrendingUp className="w-4 h-4 text-accent-cyan" />
            <span className="text-sm">Total Revenue</span>
          </div>
          <div className="text-2xl font-bold text-white">{formatCurrency(totalRevenue)}</div>
          <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-accent-cyan/10 rounded-full blur-xl group-hover:bg-accent-cyan/20 transition-colors"></div>
        </div>
        <div className="bg-bg-card p-4 rounded-xl border border-white/5 hover:border-white/10 transition-colors relative overflow-hidden group">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <Package className="w-4 h-4 text-accent-orange" />
            <span className="text-sm">Units Sold</span>
          </div>
          <div className="text-2xl font-bold text-white">{unitsSold.toLocaleString()}</div>
          <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-accent-orange/10 rounded-full blur-xl group-hover:bg-accent-orange/20 transition-colors"></div>
        </div>
      </div>

      <div className="flex flex-col gap-4 mt-2">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Latest Insight</h3>
        <InsightCard insight={insight} />
      </div>

      <CsvUploader />

      <div className="flex flex-col gap-4 mt-auto pt-6 border-t border-white/5">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Data Sources</h3>
        <div className="flex flex-col gap-3">
          {['sales', 'India_Life_Insurance_Claims', 'sales_data'].map((source) => (
            <div key={source} className="flex items-center gap-3 text-sm text-gray-400 hover:text-accent-cyan cursor-pointer transition-colors group">
              <div className="w-8 h-8 rounded-lg bg-bg-card border border-white/5 flex items-center justify-center group-hover:border-accent-cyan/30 transition-colors">
                <Database className="w-4 h-4 text-accent-blue" />
              </div>
              <span className="truncate font-medium">{source}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
