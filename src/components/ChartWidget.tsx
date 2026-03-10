import React from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ChartConfig } from '../context/DashboardContext';

const COLORS = ['#00E5FF', '#1E88E5', '#FF7A00', '#D500F9', '#00C853', '#FFD600'];

interface ChartWidgetProps {
  key?: React.Key;
  title: string;
  config: ChartConfig | null;
  data: any[] | null;
  isLoading?: boolean;
}

export default function ChartWidget({ title, config, data, isLoading }: ChartWidgetProps) {
  const renderChart = () => {
    if (isLoading) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center text-accent-cyan h-full">
          <div className="w-8 h-8 border-4 border-accent-cyan/30 border-t-accent-cyan rounded-full animate-spin mb-4"></div>
          <p className="text-sm font-medium text-glow-cyan">Analyzing data...</p>
        </div>
      );
    }

    if (!data || data.length === 0 || !config) {
      return (
        <div className="flex-1 flex items-center justify-center text-gray-500 text-sm h-full">
          No data available
        </div>
      );
    }

    switch (config.chart_type) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
              <XAxis dataKey={config.x_axis} stroke="#ffffff30" fontSize={10} tickMargin={10} />
              <YAxis stroke="#ffffff30" fontSize={10} />
              <Tooltip contentStyle={{ backgroundColor: '#0A1F33', borderColor: '#ffffff20', borderRadius: '8px' }} />
              <Line type="monotone" dataKey={config.y_axis} stroke="#00E5FF" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
              <XAxis dataKey={config.x_axis} stroke="#ffffff30" fontSize={10} tickMargin={10} />
              <YAxis stroke="#ffffff30" fontSize={10} />
              <Tooltip contentStyle={{ backgroundColor: '#0A1F33', borderColor: '#ffffff20', borderRadius: '8px' }} />
              <Bar dataKey={config.y_axis} fill="#1E88E5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'horizontal_bar':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" horizontal={false} />
              <XAxis type="number" stroke="#ffffff30" fontSize={10} />
              <YAxis dataKey={config.x_axis} type="category" stroke="#ffffff30" fontSize={10} />
              <Tooltip contentStyle={{ backgroundColor: '#0A1F33', borderColor: '#ffffff20', borderRadius: '8px' }} />
              <Bar dataKey={config.y_axis} fill="#FF7A00" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'pie':
      case 'donut':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey={config.y_axis}
                nameKey={config.x_axis}
                cx="50%"
                cy="50%"
                innerRadius={config.chart_type === 'donut' ? 60 : 0}
                outerRadius={100}
                fill="#8884d8"
                paddingAngle={config.chart_type === 'donut' ? 5 : 0}
                label={true}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#0A1F33', borderColor: '#ffffff20', borderRadius: '8px' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-bg-card border border-white/10 rounded-2xl p-5 flex flex-col relative overflow-hidden transition-all hover:border-white/20 hover:shadow-[0_0_15px_rgba(0,229,255,0.05)] h-full min-h-[300px]">
      <div className="flex justify-between items-center mb-4 z-10">
        <h3 className="text-sm font-semibold text-gray-300 tracking-wide">{title}</h3>
      </div>
      <div className="flex-1 w-full z-10">
        {renderChart()}
      </div>
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none"></div>
    </div>
  );
}
