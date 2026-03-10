import React, { useRef, useState } from 'react';
import Papa from 'papaparse';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { useDashboard, DashboardData } from '../context/DashboardContext';
import { GoogleGenAI } from '@google/genai';

export default function CsvUploader() {
  const { setData, setColumns, setColumnTypes, setInsight, setIsLoading, isLoading } = useDashboard();
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const detectColumnTypes = (data: DashboardData[], cols: string[]) => {
    const types: Record<string, string> = {};
    if (data.length === 0) return types;

    cols.forEach(col => {
      let isNumeric = true;
      let isDate = true;

      for (let i = 0; i < Math.min(data.length, 100); i++) {
        const val = data[i][col];
        if (val === null || val === undefined || val === '') continue;

        if (typeof val !== 'number' && isNaN(Number(val))) {
          isNumeric = false;
        }

        if (typeof val === 'string' && isNaN(Date.parse(val))) {
          isDate = false;
        } else if (typeof val === 'number') {
          isDate = false;
        }
      }

      if (isDate) types[col] = 'time';
      else if (isNumeric) types[col] = 'number';
      else types[col] = 'category';
    });

    return types;
  };

  const handleUpload = () => {
    if (!file) return;

    setIsLoading(true);

    Papa.parse<DashboardData>(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const parsedData = results.data;
        setData(parsedData);
        
        if (parsedData.length > 0) {
          const cols = Object.keys(parsedData[0]);
          setColumns(cols);
          const types = detectColumnTypes(parsedData, cols);
          setColumnTypes(types);
        }

        // Generate AI Insight
        try {
          const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
          const prompt = `Analyze this dataset and summarize business trends in 3-4 sentences. Focus on the most important insights. Data sample: ${JSON.stringify(parsedData.slice(0, 10))}`;
          
          const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
          });
          
          if (response.text) {
            setInsight(response.text);
          }
        } catch (error) {
          console.error("Error generating insight:", error);
          setInsight("Failed to generate AI insight. Please check your API key and try again.");
        } finally {
          setIsLoading(false);
        }
      },
      error: (error) => {
        console.error("Error parsing CSV:", error);
        setIsLoading(false);
      }
    });
  };

  return (
    <div className="flex flex-col gap-4 mt-2 border-t border-white/5 pt-6">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Upload CSV Data</h3>
      
      <div className="flex flex-col gap-3">
        <input 
          type="file" 
          accept=".csv" 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-3 px-4 bg-bg-card border border-white/10 text-gray-300 rounded-xl flex items-center justify-center gap-2 hover:bg-white/5 hover:border-white/20 transition-all text-sm group"
        >
          <FileText className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
          <span className="truncate max-w-[150px]">{file ? file.name : 'Select CSV File'}</span>
        </button>

        <button 
          onClick={handleUpload}
          disabled={!file || isLoading}
          className="w-full py-3 px-4 bg-accent-orange/10 border border-accent-orange/50 text-accent-orange rounded-xl flex items-center justify-center gap-2 hover:bg-accent-orange/20 hover:border-accent-orange transition-all glow-orange disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold group"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />}
          {isLoading ? 'Processing...' : 'Upload & Generate'}
        </button>
      </div>
    </div>
  );
}
