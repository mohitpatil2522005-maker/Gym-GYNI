import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) return null;

  const { healthProfile } = user;

  return (
    <div className="space-y-8 pt-4 animate-fade-in">
      {/* Header Profile Section */}
      <section className="flex flex-col items-center pt-6 pb-2">
        <div className="relative mb-4">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center border-4 border-white shadow-soft">
            <span className="text-4xl">👤</span>
          </div>
          <button className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full shadow-sm border border-surface-border flex items-center justify-center text-xs hover:bg-surface transition-colors">
            ✏️
          </button>
        </div>
        <h1 className="text-2xl font-black tracking-tight text-ink">{user.name}</h1>
        <p className="text-sm font-medium text-ink-muted mt-1">{user.email}</p>
        
        <div className="mt-6 flex items-center gap-2 bg-orange-50 px-4 py-2 rounded-full border border-orange-100">
          <span className="text-lg">🔥</span>
          <span className="font-bold text-orange-600">{user.streakCount || 0} Day Streak</span>
        </div>
      </section>

      {/* Health Profile Card */}
      <section className="card space-y-5">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-bold tracking-tight text-ink">Health Profile</h2>
          <button className="text-xs font-bold text-primary bg-primary-light px-3 py-1.5 rounded-full hover:bg-primary/20 transition-colors">
            Edit
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface rounded-2xl p-4">
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">Age</span>
            <span className="text-xl font-black text-ink">{healthProfile?.age || "--"}</span>
          </div>
          <div className="bg-surface rounded-2xl p-4">
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">Gender</span>
            <span className="text-xl font-black text-ink capitalize">{healthProfile?.gender || "--"}</span>
          </div>
          <div className="col-span-2 bg-surface rounded-2xl p-4">
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">Goal</span>
            <span className="text-lg font-bold text-ink">{healthProfile?.fitnessGoals || "Not set"}</span>
          </div>
        </div>
      </section>

      {/* Body Metrics Card */}
      <section className="card space-y-5">
        <h2 className="text-lg font-bold tracking-tight text-ink mb-2">Body Metrics</h2>
        <div className="flex items-center justify-between bg-surface rounded-2xl p-4">
          <div>
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">Start Weight</span>
            <span className="text-2xl font-black text-ink">{healthProfile?.startWeight ? `${healthProfile.startWeight} kg` : "--"}</span>
          </div>
          <div className="h-10 border-l-2 border-surface-border mx-4"></div>
          <div className="text-right">
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">Goal Weight</span>
            <span className="text-2xl font-black text-ink">{healthProfile?.goalWeight ? `${healthProfile.goalWeight} kg` : "--"}</span>
          </div>
        </div>
      </section>

      {/* Settings / Actions */}
      <section className="space-y-3 pt-4">
        <button className="w-full flex items-center justify-between card !p-5 hover:border-primary/30 cursor-pointer">
          <div className="flex items-center gap-3">
            <span className="text-xl">⚙️</span>
            <span className="font-bold text-ink">Account Settings</span>
          </div>
          <span className="text-ink-muted">→</span>
        </button>
        <button className="w-full flex items-center justify-between card !p-5 hover:border-primary/30 cursor-pointer">
          <div className="flex items-center gap-3">
            <span className="text-xl">🔔</span>
            <span className="font-bold text-ink">Notifications</span>
          </div>
          <span className="text-ink-muted">→</span>
        </button>
      </section>

      {/* Logout */}
      <section className="pt-6 pb-8">
        <button 
          onClick={handleLogout}
          className="w-full py-4 rounded-2xl bg-red-50 text-red-600 font-bold hover:bg-red-100 transition-colors active:scale-[0.98]"
        >
          Sign Out
        </button>
      </section>
    </div>
  );
}
