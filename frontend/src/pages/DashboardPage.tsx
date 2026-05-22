import { useEffect, useState } from "react";
import { FoodScanner } from "../components/scanner/FoodScanner";
import { BarcodeScanner } from "../components/scanner/BarcodeScanner";
import { CalorieChart } from "../components/dashboard/CalorieChart";
import { MacroProgress } from "../components/dashboard/MacroProgress";
import { useAuth } from "../context/AuthContext";
import { getDailyLogs, logFood } from "../api/logApi";

interface LogEntry {
  _id: string;
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  healthScore: number;
  date: string;
}

export function DashboardPage() {
  const { user } = useAuth();
  const profile = user?.healthProfile;

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [loadingLogs, setLoadingLogs] = useState(true);

  const fetchLogs = async () => {
    setLoadingLogs(true);
    try {
      const data = await getDailyLogs();
      if (data.success) {
        setLogs(data.logs);
      }
    } catch (err) {
      console.error("Failed to load daily logs", err);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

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

  // Simple goal estimations (could be dynamic based on profile)
  const calorieGoal = profile?.fitnessGoals === "Weight Loss" ? 1800 : profile?.fitnessGoals === "Muscle Gain" ? 2800 : 2200;
  const proteinGoal = profile?.fitnessGoals === "Muscle Gain" ? 180 : 120;
  const carbsGoal = 250;
  const fatGoal = 70;

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <section className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Hello, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Track your daily nutrition</p>
        </div>
      </section>

      {/* Calorie Tracking Card */}
      <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Daily Summary</h2>
        <CalorieChart caloriesConsumed={totals.calories} goal={calorieGoal} />
        
        <div className="grid grid-cols-3 gap-4 mt-6">
          <MacroProgress label="Protein" value={totals.protein} goal={proteinGoal} colorClass="bg-blue-500" />
          <MacroProgress label="Carbs" value={totals.carbs} goal={carbsGoal} colorClass="bg-purple-500" />
          <MacroProgress label="Fats" value={totals.fat} goal={fatGoal} colorClass="bg-yellow-400" />
        </div>
      </section>

      {/* Scanners */}
      <section className="grid grid-cols-2 gap-4">
        <div className="card text-center py-6 cursor-pointer hover:bg-gray-50 transition" onClick={() => document.getElementById("ai-scanner-btn")?.click()}>
          <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
             <span className="text-xl">📸</span>
          </div>
          <h3 className="font-medium">AI Photo Scan</h3>
          <p className="text-xs text-gray-500 mt-1">Snap your plate</p>
          <div className="hidden">
             {/* Hidden instance just to trigger AI scanner if needed, or we keep original UI below */}
          </div>
        </div>

        <div className="card text-center py-6 cursor-pointer hover:bg-gray-50 transition" onClick={() => setShowBarcodeScanner(true)}>
          <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
             <span className="text-xl">🔍</span>
          </div>
          <h3 className="font-medium">Barcode Scan</h3>
          <p className="text-xs text-gray-500 mt-1">Scan package</p>
        </div>
      </section>

      {/* Hidden original AI scanner component, exposed via buttons if needed, or we just render it here normally */}
      <section className="card hidden" id="ai-scanner-section">
        <FoodScanner />
      </section>
      
      {/* Real rendering of AI scanner so it's usable */}
      <section className="card">
        <h2 className="mb-4 text-lg font-semibold text-gray-800">AI Food Scanner</h2>
        <FoodScanner onScanSuccess={(data) => {
          logFood({ ...data, source: 'ai' }).then(() => fetchLogs());
        }} />
      </section>

      {/* Recent History */}
      <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Today's Meals</h2>
        </div>
        
        {loadingLogs ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : logs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No meals logged today.</p>
            <p className="text-sm text-gray-400 mt-1">Scan a food to get started!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                    log.healthScore >= 8 ? 'bg-green-500' : log.healthScore >= 5 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}>
                    {log.healthScore}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 capitalize">{log.foodName}</h4>
                    <p className="text-xs text-gray-500">{log.protein}g P • {log.carbs}g C • {log.fat}g F</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-gray-900">{log.calories}</span>
                  <span className="text-xs text-gray-500 ml-1">kcal</span>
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
    </div>
  );
}
