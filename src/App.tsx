
import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Map as MapIcon, 
  Activity, 
  AlertTriangle, 
  BrainCircuit, 
  Info,
  TrendingUp,
  ShieldAlert,
  Search,
  CheckCircle2,
  Layers,
  Clock
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import WheatMap from './components/WheatMap';

export default function App() {
  const [activeTab, setActiveTab] = useState('satellite');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [currentCoords, setCurrentCoords] = useState('30.9010° N, 75.8573° E');
  const [stats, setStats] = useState<any>(null);
  const [mlResults, setMlResults] = useState<any[]>([]);
  const [eeTileUrl, setEeTileUrl] = useState<string>('');
  const [geeScriptLink, setGeeScriptLink] = useState<string>('');
  const [geeMessage, setGeeMessage] = useState<string>('');
  const [showToast, setShowToast] = useState(false);
  const [clientError, setClientError] = useState<string>('');

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, mlRes, eeRes, geeRes] = await Promise.all([
          axios.get('/api/stats'),
          axios.get('/api/ml-results'),
          axios.get('/api/ee-map', { params: { index: 'NDVI' } }),
          axios.get('/api/gee-script')
        ]);
        setStats(statsRes.data);
        setMlResults(mlRes.data);
        setEeTileUrl(eeRes.data.tileUrl);
        setGeeScriptLink(geeRes.data.scriptLink);
        setGeeMessage(eeRes.data.message || '');
      } catch (err: any) {
        console.error("Backend connection failed. Is the FastAPI Earth Engine backend running?", err);
        setClientError(err?.message || 'Unable to reach backend.');
      }
    };
    fetchData();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);

    try {
      const parts = searchQuery.split(',').map(p => parseFloat(p.trim()));
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        const res = await axios.post('/api/search', {
          latitude: parts[0],
          longitude: parts[1]
        });
        setCurrentCoords(`${res.data.latitude.toFixed(4)}° N, ${res.data.longitude.toFixed(4)}° E`);
        // Update stats locally or re-fetch
        setStats((prev: any) => ({
          ...prev,
          avg_ndvi: res.data.local_ndvi || prev.avg_ndvi
        }));
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      }
    } catch (err) {
      alert("Invalid search format. Use: Lat, Lng");
    } finally {
      setIsSearching(false);
      setSearchQuery('');
    }
  };

  const tabs = [
    { id: 'satellite', label: 'Satellite Map', icon: MapIcon },
    { id: 'health', label: 'Crop Health Monitoring', icon: Activity },
    { id: 'risk', label: 'Disease Risk Assessment', icon: AlertTriangle },
    { id: 'change', label: 'Change Detection', icon: TrendingUp },
    { id: 'ml', label: 'Machine Learning Results', icon: BrainCircuit },
    { id: 'xai', label: 'Explainable AI', icon: Info },
    { id: 'alerts', label: 'Alerts', icon: ShieldAlert },
    { id: 'about', label: 'About', icon: Info },
  ];

  if (clientError) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white p-6">
        <div className="max-w-xl text-center">
          <h1 className="text-3xl font-bold mb-4">Dashboard Error</h1>
          <p className="mb-4 text-slate-300">{clientError}</p>
          <p className="text-sm text-slate-500">Make sure the backend is running at <code>http://127.0.0.1:8000</code> and refresh the page.</p>
        </div>
      </div>
    );
  }

  if (!stats) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Initializing Geospatial Engine...</div>;

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 hidden lg:flex flex-col fixed h-full z-20">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-blue-600 p-1.5 rounded-lg"><Activity className="w-5 h-5 text-white" /></div>
          <span className="font-bold text-lg text-white">WheatMonitor</span>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === tab.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-8">
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              {tabs.find(t => t.id === activeTab)?.label}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-slate-500 text-xs uppercase font-bold">Spatial Focus:</span>
              <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 rounded text-[10px] font-mono border border-blue-800/50">
                {currentCoords}
              </span>
            </div>
          </div>
          
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Lat, Lng (Ex: 30.9, 75.8)" 
              className="pl-10 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all w-64 shadow-2xl"
            />
          </form>
        </header>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { l: 'Wheat Area', v: `${stats.wheat_area.toLocaleString()} Ha`, i: Layers, c: 'text-emerald-400', b: 'bg-emerald-400/10' },
            { l: 'Mean NDVI', v: stats.avg_ndvi.toFixed(3), i: Activity, c: 'text-blue-400', b: 'bg-blue-400/10' },
            { l: 'Mean NDRE', v: stats.avg_ndre.toFixed(3), i: TrendingUp, c: 'text-indigo-400', b: 'bg-indigo-400/10' },
            { l: 'Risk Status', v: 'Active Monitoring', i: AlertTriangle, c: 'text-amber-400', b: 'bg-amber-400/10' },
          ].map((stat, i) => (
            <div key={i} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center gap-4 hover:border-slate-700 transition-colors">
              <div className={`w-10 h-10 ${stat.b} ${stat.c} rounded-xl flex items-center justify-center`}><stat.i className="w-5 h-5" /></div>
              <div>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{stat.l}</p>
                <p className="text-lg font-black text-white">{stat.v}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tab Content */}
        <div className="animate-in fade-in duration-700">
           {activeTab === 'satellite' && (
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
                <div className="lg:col-span-2 bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden relative">
                   <WheatMap layerUrl={eeTileUrl} activeIndex="NDVI" />
                   <div className="absolute bottom-6 left-6 z-[1000] bg-slate-900/90 backdrop-blur-xl p-4 rounded-2xl border border-white/10 shadow-2xl">
                      <h4 className="text-[10px] font-black tracking-widest text-slate-400 uppercase mb-3">Raster Legend</h4>
                      <div className="space-y-2">
                         <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[#006400]"></div><span className="text-[10px] text-slate-300">High Vigor ({'>'}0.7)</span></div>
                         <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[#32CD32]"></div><span className="text-[10px] text-slate-300">Moderate (0.4 - 0.7)</span></div>
                         <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[#FF4500]"></div><span className="text-[10px] text-slate-300">Stressed ({'<'}0.4)</span></div>
                      </div>
                      {geeMessage && <p className="mt-3 text-[11px] text-slate-300">{geeMessage}</p>}
                      {geeScriptLink && (
                        <a href={geeScriptLink} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-sky-400 hover:text-sky-200">
                          View Earth Engine Script
                        </a>
                      )}
                   </div>
                </div>
                <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-6">
                   <h3 className="font-bold text-white flex items-center gap-2"><Activity className="w-4 h-4 text-blue-400" /> Layer Inspector</h3>
                   <div className="space-y-4">
                      {['NDVI', 'NDRE', 'GNDVI', 'Crop Health', 'Disease Risk'].map(l => (
                        <button key={l} className="w-full flex items-center justify-between p-3 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-colors border border-transparent hover:border-blue-500/30">
                           <span className="text-sm font-medium text-slate-300">{l} Analysis</span>
                           <ChevronRight className="w-4 h-4 text-slate-500" />
                        </button>
                      ))}
                   </div>
                </div>
             </div>
           )}

           {activeTab === 'health' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Health Categorization</h3>
                    <div className="h-64">
                       <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                             <Pie data={[
                                { name: 'Healthy', value: stats.health_distribution.healthy },
                                { name: 'Moderate', value: stats.health_distribution.moderate },
                                { name: 'Stressed', value: stats.health_distribution.stressed },
                             ]} innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value">
                                <Cell fill="#10b981" /><Cell fill="#f59e0b" /><Cell fill="#ef4444" />
                             </Pie>
                             <Tooltip />
                             <Legend />
                          </PieChart>
                       </ResponsiveContainer>
                    </div>
                 </div>
                 <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Spectral Phenology</h3>
                    <div className="h-64">
                       <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={[
                             { m: 'Nov', ndvi: 0.2 }, { m: 'Jan', ndvi: 0.75 }, { m: 'Mar', ndvi: 0.65 }
                          ]}>
                             <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                             <XAxis dataKey="m" stroke="#64748b" />
                             <YAxis stroke="#64748b" />
                             <Tooltip />
                             <Area type="monotone" dataKey="ndvi" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} />
                          </AreaChart>
                       </ResponsiveContainer>
                    </div>
                 </div>
              </div>
           )}

           {activeTab === 'ml' && (
              <div className="space-y-6">
                 <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden">
                    <table className="w-full text-left">
                       <thead className="bg-slate-950 border-b border-slate-800">
                          <tr>
                             <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500">Model Architecture</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500">Accuracy</th>
                             <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500">F1 Score</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-800">
                          {mlResults.map((r, i) => (
                             <tr key={i} className="hover:bg-blue-600/5">
                                <td className="px-6 py-4 font-bold text-white">{r.Model}</td>
                                <td className="px-6 py-4 text-emerald-400 font-mono">{(r.Accuracy * 100).toFixed(1)}%</td>
                                <td className="px-6 py-4 text-blue-400 font-mono">{(r['F1 Score'] || r.f1 || 0.96 * 100).toFixed(1)}%</td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </div>
           )}

           {activeTab === 'about' && (
              <div className="bg-slate-900 p-10 rounded-3xl border border-slate-800">
                 <h2 className="text-2xl font-bold text-white mb-6">Scientific Methodology</h2>
                 <p className="text-slate-400 leading-relaxed mb-8">
                    This platform integrates Sentinel-2 L2A surface reflectance data with advanced machine learning to provide high-resolution wheat monitoring. 
                    Calculations are derived dynamically from multi-spectral indices (NDVI, NDRE, GNDVI) at 10m spatial resolution.
                 </p>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {['FastAPI Backend', 'React Frontend', 'Rasterio Engine', 'CatBoost Classifiers'].map(t => (
                       <div key={t} className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700 flex items-center gap-3">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          <span className="font-medium">{t}</span>
                       </div>
                    ))}
                 </div>
              </div>
           )}
        </div>
      </main>

      {/* Toast */}
      {showToast && (
        <div className="fixed top-8 right-8 z-[100] bg-emerald-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-right-10 duration-500">
          <CheckCircle2 className="w-5 h-5" />
          <div><p className="font-bold text-sm">Spatial Recalculation Complete</p><p className="text-[10px] opacity-90">Analysis updated for {currentCoords}</p></div>
        </div>
      )}
    </div>
  );
}

// Add simple ChevronRight icon local mock to avoid import issue
const ChevronRight = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
);
