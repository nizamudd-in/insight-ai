import Sidebar from './components/Sidebar';
import CenterPanel from './components/CenterPanel';
import RightPanel from './components/RightPanel';
import { DashboardProvider } from './context/DashboardContext';

export default function App() {
  return (
    <DashboardProvider>
      <div className="relative flex h-screen w-full text-white overflow-hidden font-sans bg-[#020B1A]">
        {/* Background Layer */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          {/* Blurred gradient blobs */}
          <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vh] bg-[#f2e7d8] rounded-full filter blur-[120px] opacity-40"></div>
          <div className="absolute top-[20%] right-[-10%] w-[40vw] h-[60vh] bg-[#d6e6f5] rounded-full filter blur-[120px] opacity-30"></div>
          <div className="absolute bottom-[-20%] left-[10%] w-[60vw] h-[50vh] bg-[#f0d9ff] rounded-full filter blur-[120px] opacity-40"></div>
          <div className="absolute bottom-[10%] right-[20%] w-[40vw] h-[40vh] bg-[#fff4e6] rounded-full filter blur-[120px] opacity-30"></div>
          
          {/* Dark overlay for contrast */}
          <div className="absolute inset-0 bg-black/35"></div>
        </div>

        {/* Dashboard Content */}
        <div className="relative z-10 flex h-full w-full [&>div]:backdrop-blur-md [&>div]:bg-bg-main/30">
          <Sidebar />
          <CenterPanel />
          <RightPanel />
        </div>
      </div>
    </DashboardProvider>
  );
}
