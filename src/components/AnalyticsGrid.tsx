import React from 'react';
import KpiCard from './KpiCard';
import ChartWidget from './ChartWidget';
import { useDashboard } from '../context/DashboardContext';
import { Activity, TrendingUp, Award, Target } from 'lucide-react';

const defaultHistoricalData = Array.from({ length: 10 }, (_, i) => ({
  day: `Day ${i + 1}`,
  value: Math.floor(Math.random() * 5000) + 2000,
  category: ['A', 'B', 'C'][i % 3]
}));

export default function AnalyticsGrid() {
  const { dashboardState, isQuerying } = useDashboard();

  const hasData = dashboardState.primaryChart !== null;

  if (!hasData) {
    // Render default layout
    const displayConfig = {
      chart_type: 'line',
      x_axis: 'day',
      y_axis: 'value',
      aggregation: 'sum',
      filters: [],
      limit: null,
      explanation: ''
    };

    return (
      <div className="flex flex-col gap-6 mt-6">
        {/* Row 1: KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KpiCard title="Total Revenue" value="45.2K" icon={<Activity className="w-5 h-5" />} />
          <KpiCard title="Average Revenue" value="4.5K" icon={<Target className="w-5 h-5" />} />
          <KpiCard title="Max Revenue" value="8.9K" icon={<TrendingUp className="w-5 h-5" />} />
          <KpiCard title="Top Performer" value="Category B" icon={<Award className="w-5 h-5" />} />
        </div>

        {/* Row 2: Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartWidget title="Revenue by Time" config={displayConfig as any} data={defaultHistoricalData} isLoading={isQuerying} />
          <ChartWidget title="Revenue Comparison" config={{ ...displayConfig, chart_type: 'horizontal_bar' } as any} data={defaultHistoricalData} isLoading={isQuerying} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 mt-6">
      {/* Row 1: KPI Cards */}
      {dashboardState.kpis.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboardState.kpis.map((kpi, idx) => {
            const icons = [<Activity className="w-5 h-5" />, <Target className="w-5 h-5" />, <TrendingUp className="w-5 h-5" />, <Award className="w-5 h-5" />];
            return (
              <KpiCard 
                key={idx}
                title={kpi.config.label} 
                value={String(kpi.value)} 
                icon={icons[idx % icons.length]}
              />
            );
          })}
        </div>
      )}

      {/* Row 2: Primary Chart */}
      {dashboardState.primaryChart && (
        <div className="grid grid-cols-1 gap-6">
          <ChartWidget 
            title={dashboardState.primaryChart.config.title || 'Primary Chart'}
            config={dashboardState.primaryChart.config}
            data={dashboardState.primaryChart.data}
            isLoading={isQuerying}
          />
        </div>
      )}

      {/* Row 3: Insight Charts */}
      {dashboardState.insightCharts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {dashboardState.insightCharts.map((chart, idx) => (
            <ChartWidget 
              key={idx}
              title={chart.config.title || `Insight Chart ${idx + 1}`}
              config={chart.config}
              data={chart.data}
              isLoading={isQuerying}
            />
          ))}
        </div>
      )}
    </div>
  );
}
