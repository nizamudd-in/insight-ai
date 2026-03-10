import { GoogleGenAI } from '@google/genai';
import { ChartConfig, ChatMessage } from '../context/DashboardContext';

export const generateChartConfig = async (
  question: string, 
  columns: string[], 
  chatHistory: ChatMessage[]
): Promise<ChartConfig | string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const systemInstruction = `You are a data analyst assistant for a Conversational BI Dashboard. 
The user has uploaded a dataset with the following columns: ${columns.join(', ')}.
Your task is to understand the user's question and return a JSON configuration for a chart.

If the user asks about a column or metric that does NOT exist in the dataset and cannot be derived, you MUST return a plain text message (NOT JSON) saying exactly:
"The dataset does not contain this field. Available columns are: ${columns.join(', ')}."

If the question is valid, return a JSON object with the following schema:
{
  "chart_type": "bar" | "line" | "pie" | "donut" | "horizontal_bar",
  "x_axis": "column_name for x-axis (grouping)",
  "y_axis": "column_name for y-axis (measurement)",
  "aggregation": "sum" | "average" | "count" | "min" | "max",
  "filters": "any filters mentioned (e.g., 'year=2022'), or 'none'",
  "explanation": "A brief explanation of what the chart shows.",
  "suggested_questions": ["Question 1", "Question 2", "Question 3", "Question 4"]
}

Rules for chart selection:
- time series -> line
- comparison -> bar
- distribution -> pie
- ratio -> donut
- ranking -> horizontal_bar

Rules for suggested_questions:
- Return 4-6 suggested follow-up questions.
- Be short and clear.
- Build on the current chart (e.g., filter the data, compare categories, explore trends, drill deeper).
- Avoid repeating the original query.

Consider the chat history for follow-up questions (e.g., "Now filter for 2022").
Return ONLY the JSON object or the plain text error message. Do not include markdown formatting like \`\`\`json if returning JSON.`;

  const historyText = chatHistory.map(msg => `${msg.role}: ${msg.content}`).join('\n');
  const prompt = `Chat History:\n${historyText}\n\nUser Question: ${question}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
      }
    });

    const text = response.text || '';
    
    try {
      // Extract JSON if it's wrapped in markdown blocks
      const jsonMatch = text.match(/\`\`\`(?:json)?\\s*([\\s\\S]*?)\\s*\`\`\`/);
      const jsonString = jsonMatch ? jsonMatch[1] : text;
      const config = JSON.parse(jsonString.trim());
      
      if (config.chart_type && config.x_axis && config.y_axis) {
        return config as ChartConfig;
      }
      return text;
    } catch (e) {
      return text;
    }
  } catch (error) {
    console.error("Error calling Gemini:", error);
    return "Sorry, I encountered an error while processing your request.";
  }
};
