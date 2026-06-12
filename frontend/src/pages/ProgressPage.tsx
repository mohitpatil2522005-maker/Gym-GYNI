import { useEffect, useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { getWeightLogs, addWeightLog, getWeeklyAverages } from "../api/progressApi";

interface WeightLog {
  _id: string;
  weight: number;
  date: string;
  photoUrl?: string;
}

export function ProgressPage() {
  const { user, refreshProfile } = useAuth();
  
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([]);
  const [weeklyStats, setWeeklyStats] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  
  const [showAddWeight, setShowAddWeight] = useState(false);
  const [newWeight, setNewWeight] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const weightRes = await getWeightLogs();
      const avgRes = await getWeeklyAverages();
      
      if ((weightRes as any).success) {
        setWeightLogs((weightRes as any).logs);
      }
      if ((avgRes as any).success) {
        setWeeklyStats((avgRes as any).weeklyStats);
      }
    } catch (err) {
      console.error("Failed to load progress data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveWeight = async () => {
    if (!newWeight) return;
    try {
      await addWeightLog({
        weight: Number(newWeight),
        photoUrl: previewUrl || undefined,
      });
      setShowAddWeight(false);
      setNewWeight("");
      setPreviewUrl("");
      fetchData();
      refreshProfile(); // May want to refresh to get updated goals/start weight if handled there
    } catch (err) {
      console.error("Failed to save weight", err);
    }
  };

  const latestWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight : 0;
  const startWeight = user?.healthProfile?.startWeight || latestWeight;
  const goalWeight = user?.healthProfile?.goalWeight || 0;

  return (
    <div className="space-y-6 pb-24 pt-4">
      <header>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Progress</h1>
      </header>

      {loading && <p className="text-center text-gray-400 text-sm">Loading...</p>}

      {/* Gamification */}
      <section className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex flex-col items-center">
          <span className="text-3xl mb-1">🔥</span>
          <span className="text-2xl font-bold text-gray-900">{user?.streakCount || 0}</span>
          <span className="text-xs text-gray-500 font-medium">Day streak</span>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex flex-col items-center">
          <span className="text-3xl mb-1">🎖️</span>
          <span className="text-2xl font-bold text-gray-900">0</span>
          <span className="text-xs text-gray-500 font-medium">Badges earned</span>
        </div>
      </section>

      {/* Weight Progress */}
      <section className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Weight Progress</h2>
          <button 
            onClick={() => setShowAddWeight(true)}
            className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full"
          >
            + Add Log
          </button>
        </div>

        <div className="flex justify-between mb-4">
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase">Current</p>
            <p className="text-2xl font-bold text-gray-900">{latestWeight ? `${latestWeight} kg` : '--'}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 font-medium uppercase">Start</p>
            <p className="text-2xl font-bold text-gray-400">{startWeight ? `${startWeight} kg` : '--'}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 font-medium uppercase">Goal</p>
            <p className="text-2xl font-bold text-gray-900">{goalWeight ? `${goalWeight} kg` : '--'}</p>
          </div>
        </div>

        {/* Dummy Chart Area */}
        <div className="h-32 w-full bg-gray-50 rounded-xl flex items-end p-2 gap-1 mb-4">
          {weightLogs.length > 0 ? weightLogs.map((log, _idx) => {
            // Very simple proportional height
            const maxW = Math.max(...weightLogs.map(l => l.weight), goalWeight || 100);
            const heightPct = (log.weight / maxW) * 100;
            return (
              <div key={log._id} className="w-full bg-blue-500 rounded-t-sm opacity-80" style={{ height: `${heightPct}%` }} title={`${log.weight} kg on ${new Date(log.date).toLocaleDateString()}`}></div>
            );
          }) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">No weight logs yet</div>
          )}
        </div>
      </section>

      {/* Analytics (Calories) */}
      <section className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
         <h2 className="text-lg font-semibold text-gray-900 mb-6">Daily Calories (Last 7 Days)</h2>
         <div className="flex h-40 items-end justify-between gap-2">
            {Object.keys(weeklyStats).map((dateStr) => {
              const cals = weeklyStats[dateStr].calories;
              const maxCals = Math.max(...Object.values(weeklyStats).map((v: any) => v.calories), 2000);
              const heightPct = Math.min((cals / maxCals) * 100, 100);
              const dayLabel = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });

              return (
                <div key={dateStr} className="flex flex-col items-center flex-1">
                  <div className="w-full bg-gray-100 rounded-lg flex items-end h-32">
                    <div className="w-full bg-blue-500 rounded-lg transition-all" style={{ height: `${heightPct}%` }}></div>
                  </div>
                  <span className="text-[10px] text-gray-500 mt-2">{dayLabel}</span>
                </div>
              );
            })}
         </div>
      </section>

      {/* Progress Photos */}
      <section className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Progress Photos</h2>
        <div className="flex overflow-x-auto gap-4 pb-2">
          <div 
            onClick={() => { setShowAddWeight(true); setTimeout(() => fileInputRef.current?.click(), 100); }}
            className="flex-shrink-0 w-32 h-40 bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 transition"
          >
            <span className="text-2xl mb-1">📸</span>
            <span className="text-xs font-medium text-gray-500">Upload</span>
          </div>
          {weightLogs.filter(l => l.photoUrl).map(log => (
            <div key={log._id} className="flex-shrink-0 w-32 h-40 rounded-2xl overflow-hidden relative shadow-sm border border-gray-100">
              <img src={log.photoUrl} alt="Progress" className="w-full h-full object-cover" />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-2 text-white text-[10px] font-medium">
                {new Date(log.date).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Add Weight Modal */}
      {showAddWeight && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 max-w-sm w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Log Weight & Photo</h2>
            
            <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
            <input 
              type="number" 
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 mb-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              placeholder="e.g. 75"
            />

            <label className="block text-sm font-medium text-gray-700 mb-1">Progress Photo (Optional)</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl mb-6 flex items-center justify-center cursor-pointer hover:bg-gray-50 overflow-hidden relative"
            >
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-gray-500 text-sm">Tap to select image</span>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handlePhotoChange}
                accept="image/*" 
                className="hidden" 
              />
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => { setShowAddWeight(false); setPreviewUrl(""); setNewWeight(""); }}
                className="flex-1 py-3 text-sm font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveWeight}
                disabled={!newWeight}
                className="flex-1 py-3 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
