import { useEffect, useState, useRef } from 'react';
import Globe from 'react-globe.gl';
import { useDashboard } from '../context/DashboardContext';

// Initial data
const initialData = [
  { region: "India", lat: 20.5937, lng: 78.9629, revenue: 45000 },
  { region: "USA", lat: 37.0902, lng: -95.7129, revenue: 92000 },
  { region: "Brazil", lat: -14.2350, lng: -51.9253, revenue: 32000 },
  { region: "China", lat: 35.8617, lng: 104.1954, revenue: 85000 },
  { region: "Germany", lat: 51.1657, lng: 10.4515, revenue: 65000 },
  { region: "Australia", lat: -25.2744, lng: 133.7751, revenue: 28000 },
  { region: "South Africa", lat: -30.5595, lng: 22.9375, revenue: 15000 },
  { region: "Japan", lat: 36.2048, lng: 138.2529, revenue: 72000 },
  { region: "UK", lat: 55.3781, lng: -3.4360, revenue: 58000 },
];

const regionCoordinates: Record<string, {lat: number, lng: number}> = {
  "India": {lat: 20.5937, lng: 78.9629},
  "USA": {lat: 37.0902, lng: -95.7129},
  "Germany": {lat: 51.1657, lng: 10.4515},
  "Brazil": {lat: -14.2350, lng: -51.9253},
  "China": {lat: 35.8617, lng: 104.1954},
  "Australia": {lat: -25.2744, lng: 133.7751},
  "South Africa": {lat: -30.5595, lng: 22.9375},
  "Japan": {lat: 36.2048, lng: 138.2529},
  "UK": {lat: 55.3781, lng: -3.4360},
  "France": {lat: 46.2276, lng: 2.2137},
  "Canada": {lat: 56.1304, lng: -106.3468},
  "Mexico": {lat: 23.6345, lng: -102.5528},
  "Italy": {lat: 41.8719, lng: 12.5674},
  "Spain": {lat: 40.4637, lng: -3.7492},
  "Russia": {lat: 61.5240, lng: 105.3188},
};

// Generate arcs between random points
const generateArcs = (data: any[]) => {
  if (!data || data.length < 2) return [];
  const arcs = [];
  for (let i = 0; i < 15; i++) {
    const start = data[Math.floor(Math.random() * data.length)];
    const end = data[Math.floor(Math.random() * data.length)];
    if (start && end && start !== end && start.lat && end.lat) {
      arcs.push({
        startLat: start.lat,
        startLng: start.lng,
        endLat: end.lat,
        endLng: end.lng,
        color: ['#00E5FF', '#1E88E5', '#FF7A00'][Math.floor(Math.random() * 3)]
      });
    }
  }
  return arcs;
};

export default function GlobeWidget() {
  const { data: contextData, activeChartData, activeChartConfig } = useDashboard();
  const globeEl = useRef<any>();
  const [globeData, setGlobeData] = useState<any[]>(initialData);
  const [arcs, setArcs] = useState<any[]>([]);
  const [dimensions, setDimensions] = useState({ width: 400, height: 400 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeChartData && activeChartConfig) {
      // Try to map activeChartData to globe if it has region-like data
      const isRegionData = activeChartData.some(d => regionCoordinates[d[activeChartConfig.x_axis] as string]);
      
      if (isRegionData) {
        const newGlobeData = activeChartData.map(d => {
          const region = d[activeChartConfig.x_axis] as string;
          const revenue = Number(d[activeChartConfig.y_axis]) || 0;
          return {
            region,
            revenue,
            lat: regionCoordinates[region]?.lat || (Math.random() * 180 - 90),
            lng: regionCoordinates[region]?.lng || (Math.random() * 360 - 180),
          };
        });
        setGlobeData(newGlobeData);
        setArcs(generateArcs(newGlobeData));
        return;
      }
    }

    if (contextData && contextData.length > 0) {
      // Group by region and sum revenue
      const groupedByRegion = contextData.reduce((acc: any, curr) => {
        const region = curr.region;
        if (!region) return acc;
        
        if (!acc[region]) {
          acc[region] = {
            region,
            revenue: 0,
            lat: curr.lat || regionCoordinates[region]?.lat || (Math.random() * 180 - 90),
            lng: curr.lng || regionCoordinates[region]?.lng || (Math.random() * 360 - 180),
          };
        }
        acc[region].revenue += Number(curr.revenue) || 0;
        return acc;
      }, {});

      const newGlobeData = Object.values(groupedByRegion);
      setGlobeData(newGlobeData);
      setArcs(generateArcs(newGlobeData));
    } else {
      setGlobeData(initialData);
      setArcs(generateArcs(initialData));
    }
  }, [contextData, activeChartData, activeChartConfig]);

  useEffect(() => {
    // Simulate real-time updates only if no context data is provided
    if (contextData && contextData.length > 0) return;

    const interval = setInterval(() => {
      setGlobeData(prev => prev.map(item => ({
        ...item,
        revenue: item.revenue + (Math.random() * 2000 - 1000)
      })));
      setArcs(generateArcs(initialData));
    }, 3000);

    return () => clearInterval(interval);
  }, [contextData]);

  useEffect(() => {
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true;
      globeEl.current.controls().autoRotateSpeed = 1.5;
      globeEl.current.controls().enableZoom = true;
      globeEl.current.pointOfView({ altitude: 2.5 });
    }
  }, []);

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight
        });
      }
    };

    updateDimensions();
    // Use ResizeObserver for more robust resizing
    const resizeObserver = new ResizeObserver(() => {
      updateDimensions();
    });
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const getHeatmapColor = (revenue: number) => {
    // Adjust thresholds based on data scale
    const maxRev = Math.max(...globeData.map(d => d.revenue), 100000);
    if (revenue > maxRev * 0.7) return '#FF7A00'; // High - Orange
    if (revenue > maxRev * 0.3) return '#D500F9'; // Medium - Purple
    return '#1E88E5'; // Low - Blue
  };

  return (
    <div ref={containerRef} className="w-full h-full cursor-move">
      <Globe
        ref={globeEl}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="rgba(0,0,0,0)"
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        
        // Heatmap points
        pointsData={globeData}
        pointLat="lat"
        pointLng="lng"
        pointColor={(d: any) => getHeatmapColor(d.revenue)}
        pointAltitude={(d: any) => Math.max(0.05, d.revenue / (Math.max(...globeData.map(d => d.revenue)) * 2))}
        pointRadius={(d: any) => Math.max(0.5, d.revenue / (Math.max(...globeData.map(d => d.revenue)) * 0.5))}
        pointsMerge={false}
        pointResolution={32}
        
        // Tooltip
        pointLabel={(d: any) => `
          <div style="background: #0A1F33; padding: 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1); font-family: sans-serif;">
            <div style="color: #fff; font-weight: bold; margin-bottom: 4px;">${d.region}</div>
            <div style="color: ${getHeatmapColor(d.revenue)};">Revenue: $${Math.round(d.revenue).toLocaleString()}</div>
          </div>
        `}

        // Arcs
        arcsData={arcs}
        arcColor="color"
        arcDashLength={0.4}
        arcDashGap={0.2}
        arcDashAnimateTime={1500}
        arcAltitudeAutoScale={0.3}
        arcStroke={0.5}
      />
    </div>
  );
}
