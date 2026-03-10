import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface DashboardData {
  [key: string]: any;
}

export interface ChartConfig {
  chart_type: 'bar' | 'line' | 'pie' | 'donut' | 'horizontal_bar';
  x_axis: string;
  y_axis: string;
  aggregation: 'sum' | 'average' | 'count' | 'min' | 'max';
  filters: string;
  explanation: string;
  suggested_questions?: string[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  chartConfig?: ChartConfig;
  chartData?: any[];
}

interface DashboardContextType {
  data: DashboardData[] | null;
  setData: (data: DashboardData[] | null) => void;
  columns: string[];
  setColumns: (columns: string[]) => void;
  insight: string;
  setInsight: (insight: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  isQuerying: boolean;
  setIsQuerying: (loading: boolean) => void;
  activeChartConfig: ChartConfig | null;
  setActiveChartConfig: (config: ChartConfig | null) => void;
  activeChartData: any[] | null;
  setActiveChartData: (data: any[] | null) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const DashboardProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<DashboardData[] | null>(null);
  const [columns, setColumns] = useState<string[]>([]);
  const [insight, setInsight] = useState<string>("Upload a dataset to start analyzing.");
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isQuerying, setIsQuerying] = useState(false);
  const [activeChartConfig, setActiveChartConfig] = useState<ChartConfig | null>(null);
  const [activeChartData, setActiveChartData] = useState<any[] | null>(null);

  return (
    <DashboardContext.Provider value={{ 
      data, setData, 
      columns, setColumns,
      insight, setInsight, 
      isLoading, setIsLoading,
      chatHistory, setChatHistory,
      isQuerying, setIsQuerying,
      activeChartConfig, setActiveChartConfig,
      activeChartData, setActiveChartData
    }}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};
