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
        <h1 className="text-2xl font-bold text-ink tracking-tight">Progress</h1>
      </header>

      {loading && <p className="text-center text-ink-muted text-sm">Loading...</p>}

      {/* Gamification */}
      <section className="grid grid-cols-2 gap-4">
        <div className="card flex flex-col items-center justify-center p-6 bg-gradient-to-br from-orange-50 to-orange-100/50 border-orange-100/50">
          <span className="text-4xl mb-2 drop-shadow-sm">🔥</span>
          <span className="text-3xl font-black text-orange-900">{user?.streakCount || 0}</span>
          <span className="text-xs text-orange-700/80 font-bold uppercase tracking-wider mt-1">Day streak</span>
        </div>
        <div className="card flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-100/50">
          <span className="text-4xl mb-2 drop-shadow-sm">🎖️</span>
          <span className="text-3xl font-black text-blue-900">0</span>
          <span className="text-xs text-blue-700/80 font-bold uppercase tracking-wider mt-1">Badges</span>
        </div>
      </section>

      {/* Weight Progress */}
      <section className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black tracking-tight text-ink">Weight Progress</h2>
          <button 
            onClick={() => setShowAddWeight(true)}
            className="text-xs font-bold text-primary bg-primary-light px-4 py-2 rounded-full hover:bg-primary/20 transition-colors"
          >
            + Add Log
          </button>
        </div>

        <div className="flex justify-between mb-4">
          <div>
            <p className="text-xs text-ink-muted font-medium uppercase">Current</p>
            <p className="text-2xl font-bold text-ink">{latestWeight ? `${latestWeight} kg` : '--'}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-ink-muted font-medium uppercase">Start</p>
            <p className="text-2xl font-bold text-ink-muted">{startWeight ? `${startWeight} kg` : '--'}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-ink-muted font-medium uppercase">Goal</p>
            <p className="text-2xl font-bold text-ink">{goalWeight ? `${goalWeight} kg` : '--'}</p>
          </div>
        </div>

        {/* Dummy Chart Area */}
        <div className="h-32 w-full bg-surface rounded-xl flex items-end p-2 gap-1 mb-4">
          {weightLogs.length > 0 ? weightLogs.map((log, _idx) => {
            // Very simple proportional height
            const maxW = Math.max(...weightLogs.map(l => l.weight), goalWeight || 100);
            const heightPct = (log.weight / maxW) * 100;
            return (
              <div key={log._id} className="w-full bg-blue-500 rounded-t-sm opacity-80" style={{ height: `${heightPct}%` }} title={`${log.weight} kg on ${new Date(log.date).toLocaleDateString()}`}></div>
            );
          }) : (
            <div className="w-full h-full flex items-center justify-center text-ink-muted text-sm">No weight logs yet</div>
          )}
        </div>
      </section>

      {/* Analytics (Calories) */}
      <section className="card">
         <h2 className="text-xl font-black tracking-tight text-ink mb-6">Daily Calories</h2>
         <div className="flex h-40 items-end justify-between gap-2">
            {Object.keys(weeklyStats).map((dateStr) => {
              const cals = weeklyStats[dateStr].calories;
              const maxCals = Math.max(...Object.values(weeklyStats).map((v: any) => v.calories), 2000);
              const heightPct = Math.min((cals / maxCals) * 100, 100);
              const dayLabel = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });

              return (
                <div key={dateStr} className="flex flex-col items-center flex-1">
                  <div className="w-full bg-surface-muted rounded-lg flex items-end h-32">
                    <div className="w-full bg-blue-500 rounded-lg transition-all" style={{ height: `${heightPct}%` }}></div>
                  </div>
                  <span className="text-[10px] text-ink-muted mt-2">{dayLabel}</span>
                </div>
              );
            })}
         </div>
      </section>

      {/* Progress Photos */}
      <section className="card">
        <h2 className="text-xl font-black tracking-tight text-ink mb-6">Progress Photos</h2>
        <div className="flex overflow-x-auto gap-4 pb-2 snap-x">
          <div 
            onClick={() => { setShowAddWeight(true); setTimeout(() => fileInputRef.current?.click(), 100); }}
            className="snap-start flex-shrink-0 w-32 h-40 bg-surface border-2 border-dashed border-surface-border rounded-[1.5rem] flex flex-col items-center justify-center cursor-pointer hover:bg-surface-muted transition-colors"
          >
            <span className="text-2xl mb-2">📸</span>
            <span className="text-xs font-bold text-ink-muted uppercase tracking-wider">Upload</span>
          </div>
          {weightLogs.filter(l => l.photoUrl).map(log => (
            <div key={log._id} className="flex-shrink-0 w-32 h-40 rounded-2xl overflow-hidden relative shadow-sm border border-surface-border">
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
          <div className="bg-input rounded-3xl shadow-sm border border-surface-border max-w-sm w-full p-6">
            <h2 className="text-lg font-bold text-ink mb-4">Log Weight & Photo</h2>
            
            <label className="block text-sm font-medium text-ink mb-1">Weight (kg)</label>
            <input 
              type="number" 
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              className="w-full border border-input-border bg-input rounded-xl px-4 py-3 mb-4 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
              placeholder="e.g. 75"
            />

            <label className="block text-sm font-medium text-ink mb-1">Progress Photo (Optional)</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-32 border-2 border-dashed border-input-border rounded-xl mb-6 flex items-center justify-center cursor-pointer hover:bg-surface-muted overflow-hidden relative"
            >
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-ink-muted text-sm">Tap to select image</span>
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
                className="flex-1 py-3 text-sm font-semibold text-ink bg-surface-muted rounded-xl hover:bg-surface transition"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveWeight}
                disabled={!newWeight}
                className="flex-1 py-3 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-hover disabled:opacity-50 transition"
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
