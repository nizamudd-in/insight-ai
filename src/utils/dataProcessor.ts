import { DashboardData, ChartConfig, KpiConfig } from '../context/DashboardContext';

export const computeKpi = (data: DashboardData[], config: KpiConfig): number | string => {
  if (!data || data.length === 0) return 0;

  const validData = data.filter(row => row[config.value_column] !== undefined && row[config.value_column] !== null);
  const values = validData.map(row => Number(row[config.value_column])).filter(val => !isNaN(val));

  if (values.length === 0) return 0;

  let result = 0;
  switch (config.aggregation) {
    case 'sum':
      result = values.reduce((a, b) => a + b, 0);
      break;
    case 'average':
      result = values.reduce((a, b) => a + b, 0) / values.length;
      break;
    case 'count':
      result = values.length;
      break;
    case 'max':
      result = Math.max(...values);
      break;
    case 'min':
      result = Math.min(...values);
      break;
    default:
      result = values.reduce((a, b) => a + b, 0);
  }

  if (config.format === 'currency') {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(result);
  } else if (config.format === 'percentage') {
    return new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 }).format(result / 100);
  } else {
    // Format large numbers
    if (result >= 1000000) {
      return (result / 1000000).toFixed(1) + 'M';
    } else if (result >= 1000) {
      return (result / 1000).toFixed(1) + 'K';
    }
    return Number.isInteger(result) ? result.toString() : result.toFixed(2);
  }
};

export const processData = (data: DashboardData[], config: ChartConfig) => {
  if (!data || data.length === 0) return [];

  const { x_axis, y_axis, aggregation, filters, limit } = config;

  // Basic filtering (if filters is an array of strings like "year=2022")
  let filteredData = data;
  if (filters && Array.isArray(filters) && filters.length > 0) {
    filteredData = data.filter(row => {
      // All filters must match (AND logic)
      return filters.every(filterStr => {
        if (filterStr === 'none') return true;
        const match = filterStr.match(/(\w+)\s*(=|>|<|>=|<=|!=)\s*([\w\d\s]+)/);
        if (match) {
          const [_, col, op, val] = match;
          const rowVal = row[col] !== undefined && row[col] !== null ? String(row[col]).trim().toLowerCase() : '';
          const targetVal = val.trim().toLowerCase();
          
          switch(op) {
            case '=': return rowVal === targetVal;
            case '!=': return rowVal !== targetVal;
            case '>': return Number(rowVal) > Number(targetVal);
            case '<': return Number(rowVal) < Number(targetVal);
            case '>=': return Number(rowVal) >= Number(targetVal);
            case '<=': return Number(rowVal) <= Number(targetVal);
            default: return rowVal === targetVal;
          }
        }
        // If it's just a keyword filter (e.g. "private_insurers"), we might need a more complex logic
        // For now, if it doesn't match the regex, we just do a simple text search across the row
        return Object.values(row).some(v => String(v).toLowerCase().includes(filterStr.toLowerCase()));
      });
    });
  }

  // Grouping
  const grouped = filteredData.reduce((acc: any, row) => {
    const xValue = row[x_axis];
    if (xValue === undefined || xValue === null) return acc;
    
    const key = String(xValue);
    if (!acc[key]) {
      acc[key] = [];
    }
    
    const yValue = Number(row[y_axis]);
    if (!isNaN(yValue)) {
      acc[key].push(yValue);
    }
    return acc;
  }, {});

  // Aggregation
  const result = Object.keys(grouped).map(key => {
    const values = grouped[key];
    let aggregatedValue = 0;

    if (values.length > 0) {
      switch (aggregation) {
        case 'sum':
          aggregatedValue = values.reduce((a: number, b: number) => a + b, 0);
          break;
        case 'average':
          aggregatedValue = values.reduce((a: number, b: number) => a + b, 0) / values.length;
          break;
        case 'count':
          aggregatedValue = values.length;
          break;
        case 'max':
          aggregatedValue = Math.max(...values);
          break;
        case 'min':
          aggregatedValue = Math.min(...values);
          break;
        default:
          aggregatedValue = values.reduce((a: number, b: number) => a + b, 0);
      }
    }

    return {
      [x_axis]: key,
      [y_axis]: Number(aggregatedValue.toFixed(2))
    };
  });

  // Sort by y_axis descending
  result.sort((a, b) => Number(b[y_axis]) - Number(a[y_axis]));

  // Apply limit if specified, otherwise default to 20
  const finalLimit = limit && limit > 0 ? limit : 20;
  return result.slice(0, finalLimit);
};
