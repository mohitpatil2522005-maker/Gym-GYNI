import { useEffect, useState } from "react";
import { FoodScanner } from "../components/scanner/FoodScanner";
import { BarcodeScanner } from "../components/scanner/BarcodeScanner";
import { CalorieChart } from "../components/dashboard/CalorieChart";
import { MacroProgress } from "../components/dashboard/MacroProgress";
import { useAuth } from "../context/AuthContext";
import { getDailyLogs, logFood } from "../api/logApi";
import { CustomFoodPage } from "./CustomFoodPage";

interface LogEntry {
  _id: string;
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  healthScore: number;
  date: string;
  imageUrl?: string;
}

export function DashboardPage() {
  const { user, tdeeGoals } = useAuth();
  const profile = user?.healthProfile;

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [showCustomFood, setShowCustomFood] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showFabMenu, setShowFabMenu] = useState(false);
  const [showAiScanner, setShowAiScanner] = useState(false);

  const getWeekDates = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day; // Sunday is 0
    return Array.from({ length: 7 }, (_, i) => {
      const newD = new Date(d);
      newD.setDate(diff + i);
      return newD;
    });
  };
  const weekDates = getWeekDates(new Date());

  const fetchLogs = async () => {
    setLoadingLogs(true);
    try {
      const dateString = selectedDate.toISOString().split("T")[0];
      const result = await getDailyLogs(dateString);
      if ((result as { success: boolean }).success) {
        setLogs((result as { logs: LogEntry[] }).logs);
      }
    } catch (err) {
      console.error("Failed to load daily logs", err);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [selectedDate]);

  const handleBarcodeSuccess = async (data: any) => {
    setShowBarcodeScanner(false);
    try {
      await logFood({ ...data, source: "barcode" });
      fetchLogs();
    } catch (err) {
      console.error("Failed to log food", err);
    }
  };

  const totals = logs.reduce(
    (acc, log) => {
      acc.calories += log.calories || 0;
      acc.protein += log.protein || 0;
      acc.carbs += log.carbs || 0;
      acc.fat += log.fat || 0;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  // Use TDEE-computed goals from the API, falling back to estimates if profile is incomplete
  const calorieGoal = tdeeGoals?.calories ?? (profile?.fitnessGoals === "Weight Loss" ? 1800 : profile?.fitnessGoals === "Muscle Gain" ? 2800 : 2200);
  const proteinGoal = tdeeGoals?.protein ?? (profile?.fitnessGoals === "Muscle Gain" ? 180 : 120);
  const carbsGoal = tdeeGoals?.carbs ?? 250;
  const fatGoal = tdeeGoals?.fat ?? 70;

  return (
    <div className="space-y-6 pb-20">
      {/* Header & Date Strip */}
      <section className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Hello, {user?.name?.split(" ")[0]}
            </h1>
            <p className="text-sm text-ink-muted mt-1">Track your daily nutrition</p>
          </div>
          <div className="flex items-center gap-2 bg-orange-50 dark:bg-orange-950/30 px-3 py-1.5 rounded-full shadow-sm border border-orange-100 dark:border-orange-900">
            <span className="text-lg">🔥</span>
            <span className="font-bold text-orange-600 dark:text-orange-400">{user?.streakCount || 0}</span>
          </div>
        </div>
        
        <div className="flex justify-between items-center py-2">
          {weekDates.map((date, idx) => {
            const isSelected = date.getDate() === selectedDate.getDate() && date.getMonth() === selectedDate.getMonth();
            const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
            return (
              <button 
                key={idx}
                onClick={() => setSelectedDate(date)}
                className={`flex flex-col items-center justify-center w-12 h-16 rounded-2xl transition ${
                  isSelected ? "bg-accent text-white shadow-md" : "text-ink-muted hover:bg-surface-muted"
                }`}
              >
                <span className="text-xs font-medium mb-1">{days[date.getDay()]}</span>
                <span className={`text-lg font-bold ${isSelected ? "text-white" : "text-ink"}`}>
                  {String(date.getDate()).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Calorie Tracking Card */}
      <section className="card">
        <h2 className="text-xl font-black tracking-tight text-ink mb-4">Daily Summary</h2>
        <CalorieChart caloriesConsumed={totals.calories} goal={calorieGoal} />
        
        <div className="grid grid-cols-3 gap-4 mt-6">
          <MacroProgress label="Protein" value={totals.protein} goal={proteinGoal} colorClass="bg-primary" />
          <MacroProgress label="Carbs" value={totals.carbs} goal={carbsGoal} colorClass="bg-purple-500" />
          <MacroProgress label="Fats" value={totals.fat} goal={fatGoal} colorClass="bg-orange-400" />
        </div>
      </section>



      {/* Recent History */}
      <section className="card mb-24">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black tracking-tight text-ink">Today's Meals</h2>
        </div>
        
        {loadingLogs ? (
          <p className="text-sm text-ink-muted">Loading...</p>
        ) : logs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-ink-muted">No meals logged today.</p>
            <p className="text-sm text-ink-muted/70 mt-1">Scan a food to get started!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log._id} className="flex items-center justify-between p-3 rounded-xl bg-surface border border-surface-border hover:bg-surface-muted transition">
                <div className="flex items-center gap-4">
                  {log.imageUrl ? (
                    <img src={log.imageUrl} alt={log.foodName} className="w-12 h-12 rounded-full object-cover shadow-sm border border-surface-border" />
                  ) : (
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white shadow-sm ${
                      log.healthScore >= 8 ? 'bg-green-500' : log.healthScore >= 5 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}>
                      {log.healthScore}
                    </div>
                  )}
                  <div>
                    <h4 className="font-medium text-ink capitalize">{log.foodName}</h4>
                    <p className="text-xs text-ink-muted">{log.protein}g P • {log.carbs}g C • {log.fat}g F</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-ink">{log.calories}</span>
                  <span className="text-xs text-ink-muted ml-1">kcal</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {showBarcodeScanner && (
        <BarcodeScanner
          onClose={() => setShowBarcodeScanner(false)}
          onScanSuccess={handleBarcodeSuccess}
        />
      )}

      {showCustomFood && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-input rounded-3xl shadow-sm border border-surface-border max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <CustomFoodPage onCreated={() => {
              setShowCustomFood(false);
              fetchLogs();
            }} />
            <button
              type="button"
              onClick={() => setShowCustomFood(false)}
              className="mt-4 w-full rounded-xl border border-surface-border py-2 text-sm text-ink hover:bg-surface-muted"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showAiScanner && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-input rounded-3xl shadow-sm border border-surface-border max-w-md w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="mb-4 text-lg font-semibold text-ink">AI Food Scanner</h2>
            <FoodScanner onScanSuccess={(data) => {
              logFood({ ...data, source: 'ai' }).then(() => {
                fetchLogs();
                setShowAiScanner(false);
              });
            }} />
            <button onClick={() => setShowAiScanner(false)} className="mt-4 w-full rounded-xl border border-surface-border py-2 text-sm text-ink hover:bg-surface-muted">Close</button>
          </div>
        </div>
      )}

      {/* FAB */}
      <div className="fixed bottom-24 right-6 flex flex-col items-end z-40">
        {showFabMenu && (
          <div className="flex flex-col items-end gap-3 mb-4">
            <button onClick={() => { setShowAiScanner(true); setShowFabMenu(false); }} className="flex items-center gap-3 bg-input px-4 py-2 rounded-full shadow-lg border border-surface-border hover:bg-surface-muted transition">
              <span className="text-sm font-medium text-ink">AI Scan</span>
              <div className="w-10 h-10 bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 rounded-full flex items-center justify-center text-lg shadow-sm">📸</div>
            </button>
            <button onClick={() => { setShowBarcodeScanner(true); setShowFabMenu(false); }} className="flex items-center gap-3 bg-input px-4 py-2 rounded-full shadow-lg border border-surface-border hover:bg-surface-muted transition">
              <span className="text-sm font-medium text-ink">Barcode</span>
              <div className="w-10 h-10 bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300 rounded-full flex items-center justify-center text-lg shadow-sm">🔍</div>
            </button>
            <button onClick={() => { setShowCustomFood(true); setShowFabMenu(false); }} className="flex items-center gap-3 bg-input px-4 py-2 rounded-full shadow-lg border border-surface-border hover:bg-surface-muted transition">
              <span className="text-sm font-medium text-ink">Custom</span>
              <div className="w-10 h-10 bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 rounded-full flex items-center justify-center text-lg shadow-sm">🍎</div>
            </button>
          </div>
        )}
        <button 
          onClick={() => setShowFabMenu(!showFabMenu)}
          className="w-14 h-14 bg-accent text-white rounded-full flex items-center justify-center shadow-xl hover:bg-accent-hover transition text-2xl"
        >
          {showFabMenu ? "×" : "+"}
        </button>
      </div>
    </div>
  );
}
