import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Table } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useDashboard, ChartConfig, ChatMessage } from '../context/DashboardContext';
import { generateChartConfig } from '../services/geminiService';
import { processData } from '../utils/dataProcessor';

const COLORS = ['#00E5FF', '#1E88E5', '#FF7A00', '#D500F9', '#00C853', '#FFD600'];

const DynamicChart = ({ config, data }: { config: ChartConfig, data: any[] }) => {
  if (!data || data.length === 0) return <div className="text-gray-500 text-sm p-4 text-center">No data to display for this query.</div>;

  const renderChart = () => {
    switch (config.chart_type) {
      case 'line':
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
            <XAxis dataKey={config.x_axis} stroke="#ffffff30" fontSize={10} tickMargin={10} />
            <YAxis stroke="#ffffff30" fontSize={10} />
            <Tooltip contentStyle={{ backgroundColor: '#0A1F33', borderColor: '#ffffff20', borderRadius: '8px' }} />
            <Line type="monotone" dataKey={config.y_axis} stroke="#00E5FF" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        );
      case 'horizontal_bar':
        return (
          <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" horizontal={false} />
            <XAxis type="number" stroke="#ffffff30" fontSize={10} />
            <YAxis dataKey={config.x_axis} type="category" stroke="#ffffff30" fontSize={10} width={80} />
            <Tooltip contentStyle={{ backgroundColor: '#0A1F33', borderColor: '#ffffff20', borderRadius: '8px' }} />
            <Bar dataKey={config.y_axis} fill="#FF7A00" radius={[0, 4, 4, 0]} />
          </BarChart>
        );
      case 'pie':
      case 'donut':
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey={config.y_axis}
              nameKey={config.x_axis}
              cx="50%"
              cy="50%"
              innerRadius={config.chart_type === 'donut' ? 40 : 0}
              outerRadius={70}
              fill="#8884d8"
              paddingAngle={config.chart_type === 'donut' ? 5 : 0}
              label={false}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: '#0A1F33', borderColor: '#ffffff20', borderRadius: '8px' }} />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
          </PieChart>
        );
      case 'bar':
      default:
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
            <XAxis dataKey={config.x_axis} stroke="#ffffff30" fontSize={10} tickMargin={10} />
            <YAxis stroke="#ffffff30" fontSize={10} />
            <Tooltip contentStyle={{ backgroundColor: '#0A1F33', borderColor: '#ffffff20', borderRadius: '8px' }} />
            <Bar dataKey={config.y_axis} fill="#1E88E5" radius={[4, 4, 0, 0]} />
          </BarChart>
        );
    }
  };

  return (
    <div className="h-56 w-full mt-4 bg-bg-main/50 rounded-xl p-3 border border-white/5 shadow-inner">
      <ResponsiveContainer width="100%" height="100%">
        {renderChart()}
      </ResponsiveContainer>
    </div>
  );
};

export default function RightPanel() {
  const { data, columns, chatHistory, setChatHistory, isQuerying, setIsQuerying, setInsight, setActiveChartConfig, setActiveChartData } = useDashboard();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isQuerying]);

  const handleSend = async (overrideQuestion?: string) => {
    const question = overrideQuestion || inputValue.trim();
    if (!question || !data || data.length === 0) return;

    if (!overrideQuestion) {
      setInputValue('');
    }
    
    const newUserMessage: ChatMessage = { role: 'user', content: question };
    setChatHistory(prev => [...prev, newUserMessage]);
    setIsQuerying(true);

    try {
      const result = await generateChartConfig(question, columns, chatHistory);
      
      if (typeof result === 'string') {
        // Error or plain text response
        setChatHistory(prev => [...prev, { role: 'assistant', content: result }]);
      } else {
        // Valid chart config
        const chartData = processData(data, result);
        setChatHistory(prev => [...prev, { 
          role: 'assistant', 
          content: result.explanation,
          chartConfig: result,
          chartData: chartData
        }]);
        setInsight(result.explanation); // Update global insight
        setActiveChartConfig(result);
        setActiveChartData(chartData);
      }
    } catch (error) {
      setChatHistory(prev => [...prev, { role: 'assistant', content: "Sorry, an error occurred while processing your query." }]);
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <div className="w-[400px] h-full bg-bg-main border-l border-white/10 flex flex-col shrink-0 relative">
      {/* Subtle background glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-accent-blue/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="p-6 border-b border-white/10 relative z-10">
        <h2 className="text-xl font-bold text-white tracking-wide">Conversational BI</h2>
        <p className="text-sm text-gray-400 mt-1">Ask questions about your data</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 relative z-10">
        {chatHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 gap-4">
            <div className="w-16 h-16 rounded-full bg-bg-card border border-white/5 flex items-center justify-center mb-2">
              <Bot className="w-8 h-8 text-accent-blue opacity-50" />
            </div>
            <p className="text-sm leading-relaxed">Upload a CSV dataset and ask me questions like:<br/><span className="text-accent-cyan/70">"Show revenue by region"</span></p>
          </div>
        ) : (
          chatHistory.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'assistant' && (
                <div className="w-10 h-10 rounded-full bg-accent-cyan/10 flex items-center justify-center shrink-0 border border-accent-cyan/30 shadow-[0_0_10px_rgba(0,229,255,0.1)]">
                  <Bot className="w-5 h-5 text-accent-cyan" />
                </div>
              )}
              
              <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[85%]`}>
                <div className={`px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-accent-blue/20 border border-accent-blue/30 text-white rounded-tr-sm' 
                    : 'bg-bg-card border border-white/10 text-gray-300 rounded-tl-sm'
                }`}>
                  {msg.content}
                </div>
                
                {msg.chartConfig && msg.chartData && (
                  <div className="w-full mt-3 bg-bg-card border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-colors group">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                        {msg.chartConfig.y_axis.replace(/_/g, ' ')} by {msg.chartConfig.x_axis.replace(/_/g, ' ')}
                      </h3>
                    </div>
                    <DynamicChart config={msg.chartConfig} data={msg.chartData} />
                    
                    {/* Data Preview Table */}
                    <div className="mt-4 pt-4 border-t border-white/5">
                      <div className="flex items-center gap-2 mb-2 text-gray-400">
                        <Table className="w-4 h-4" />
                        <span className="text-xs font-semibold uppercase tracking-widest">Data Preview</span>
                      </div>
                      <div className="max-h-32 overflow-y-auto overflow-x-auto rounded-lg border border-white/5 bg-bg-main/30 custom-scrollbar">
                        <table className="w-full text-left text-xs text-gray-300">
                          <thead className="bg-white/5 sticky top-0">
                            <tr>
                              <th className="px-3 py-2 font-medium">{msg.chartConfig.x_axis}</th>
                              <th className="px-3 py-2 font-medium">{msg.chartConfig.y_axis}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {msg.chartData.slice(0, 10).map((row, i) => (
                              <tr key={i} className="hover:bg-white/5 transition-colors">
                                <td className="px-3 py-2 max-w-[100px] truncate">{row[msg.chartConfig!.x_axis]}</td>
                                <td className="px-3 py-2">{typeof row[msg.chartConfig!.y_axis] === 'number' ? row[msg.chartConfig!.y_axis].toLocaleString() : row[msg.chartConfig!.y_axis]}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    
                    {/* Suggested Questions */}
                    {msg.chartConfig.suggested_questions && msg.chartConfig.suggested_questions.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-white/5">
                        <p className="text-xs text-gray-400 mb-2 font-medium">Suggested Follow-ups:</p>
                        <div className="flex flex-wrap gap-2">
                          {msg.chartConfig.suggested_questions.map((q, qIdx) => (
                            <button
                              key={qIdx}
                              onClick={() => handleSend(q)}
                              disabled={isQuerying}
                              className="text-xs bg-accent-blue/10 hover:bg-accent-blue/20 text-accent-cyan border border-accent-blue/30 rounded-full px-3 py-1.5 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-10 h-10 rounded-full bg-bg-card border border-white/10 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-gray-400" />
                </div>
              )}
            </div>
          ))
        )}
        
        {isQuerying && (
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-accent-cyan/10 flex items-center justify-center shrink-0 border border-accent-cyan/30 shadow-[0_0_10px_rgba(0,229,255,0.1)]">
              <Bot className="w-5 h-5 text-accent-cyan" />
            </div>
            <div className="bg-bg-card border border-white/10 text-gray-300 px-5 py-4 rounded-2xl rounded-tl-sm flex items-center gap-3 shadow-sm">
              <Loader2 className="w-4 h-4 animate-spin text-accent-cyan" />
              <span className="text-sm font-medium">Analyzing data...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 border-t border-white/10 bg-bg-main relative z-10">
        <div className="relative group">
          <input 
            type="text" 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={data && data.length > 0 ? "Ask about your data..." : "Upload a CSV first..."}
            disabled={!data || data.length === 0 || isQuerying}
            className="w-full bg-bg-card border border-white/10 rounded-full py-4 pl-5 pr-14 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-accent-cyan/50 focus:ring-1 focus:ring-accent-cyan/50 transition-all disabled:opacity-50 hover:border-white/20"
          />
          <button 
            onClick={() => handleSend()}
            disabled={!data || data.length === 0 || isQuerying || !inputValue.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-accent-blue rounded-full flex items-center justify-center hover:bg-accent-cyan transition-colors disabled:opacity-50 disabled:hover:bg-accent-blue shadow-[0_0_10px_rgba(30,136,229,0.3)]"
          >
            <Send className="w-4 h-4 text-white ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
