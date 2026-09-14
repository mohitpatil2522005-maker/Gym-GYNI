import { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function formatHeight(height?: number) {
  if (!height) return "--";

  const totalInches = height / 2.54;
  const feet = Math.floor(totalInches / 12);
  let inches = Math.round(totalInches - feet * 12);

  // Handle rounding that pushes inches to 12
  if (inches === 12) {
    return `${feet + 1} ft 0 in`;
  }

  return `${feet} ft ${inches} in`;
}

export function ProfilePage() {
  const { user, logout, updateProfileData } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dark mode state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return document.documentElement.classList.contains("dark");
  });
  const [isUploading, setIsUploading] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleDarkMode = () => {
    const isDark = document.documentElement.classList.contains("dark");
    if (isDark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setIsDarkMode(true);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        await updateProfileData({ profilePicture: base64String });
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("Failed to upload profile picture", err);
    } finally {
      setIsUploading(false);
    }
  };

  if (!user) return null;

  const { healthProfile } = user;

  return (
    <div className="space-y-8 pt-4 animate-fade-in">
      {/* Header Profile Section */}
      <section className="flex flex-col items-center pt-6 pb-2">
        <div className="relative mb-4">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center border-4 border-surface dark:border-surface-border shadow-soft overflow-hidden">
            {user.profilePicture ? (
              <img
                src={user.profilePicture}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-4xl">👤</span>
            )}
            {isUploading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="absolute bottom-0 right-0 w-8 h-8 bg-input dark:bg-surface rounded-full shadow-sm border border-surface-border flex items-center justify-center text-xs hover:bg-surface-muted transition-colors cursor-pointer z-10"
          >
            ✏️
          </button>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>
        <h1 className="text-2xl font-black tracking-tight text-ink">
          {user.name}
        </h1>
        <p className="text-sm font-medium text-ink-muted mt-1">{user.email}</p>

        <div className="mt-6 flex items-center gap-2 bg-orange-50 dark:bg-orange-950/30 px-4 py-2 rounded-full border border-orange-100 dark:border-orange-900">
          <span className="text-lg">🔥</span>
          <span className="font-bold text-orange-600 dark:text-orange-400">
            {user.streakCount || 0} Day Streak
          </span>
        </div>
      </section>

      {/* Health Profile Card */}
      <section className="card space-y-5">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-bold tracking-tight text-ink">
            Health Profile
          </h2>
          <button className="text-xs font-bold text-primary bg-primary-light px-3 py-1.5 rounded-full hover:bg-primary/20 transition-colors">
            Edit
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface rounded-2xl p-4">
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">
              Age
            </span>
            <span className="text-xl font-black text-ink">
              {healthProfile?.age || "--"}
            </span>
          </div>
          <div className="bg-surface rounded-2xl p-4">
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">
              Gender
            </span>
            <span className="text-xl font-black text-ink capitalize">
              {healthProfile?.gender || "--"}
            </span>
          </div>
          <div className="col-span-2 bg-surface rounded-2xl p-4">
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">
              Goal
            </span>
            <span className="text-lg font-bold text-ink">
              {healthProfile?.fitnessGoals || "Not set"}
            </span>
          </div>
        </div>
      </section>

      {/* Body Metrics Card */}
      <section className="card space-y-5">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-bold tracking-tight text-ink">
            Body Metrics
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-surface rounded-2xl p-4">
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">
              Height
            </span>
            <span className="text-2xl font-black text-ink">
              {formatHeight(healthProfile?.height)}
            </span>
          </div>
          <div className="bg-surface rounded-2xl p-4">
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">
              Weight
            </span>
            <span className="text-2xl font-black text-ink">
              {healthProfile?.weight ? `${healthProfile.weight} kg` : "--"}
            </span>
          </div>
          <div className="bg-surface rounded-2xl p-4">
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">
              Start Weight
            </span>
            <span className="text-xl font-black text-ink">
              {healthProfile?.startWeight
                ? `${healthProfile.startWeight} kg`
                : "--"}
            </span>
          </div>
          <div className="bg-surface rounded-2xl p-4">
            <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-1">
              Goal Weight
            </span>
            <span className="text-xl font-black text-ink">
              {healthProfile?.goalWeight
                ? `${healthProfile.goalWeight} kg`
                : "--"}
            </span>
          </div>
        </div>
      </section>

      {/* Settings / Actions */}
      <section className="space-y-3 pt-4">
        {/* Dark Mode Toggle */}
        <div className="w-full flex items-center justify-between card !p-5">
          <div className="flex items-center gap-3">
            <span className="text-xl">{isDarkMode ? "🌙" : "☀️"}</span>
            <span className="font-bold text-ink">Dark Mode</span>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`w-12 h-6 rounded-full p-1 transition-colors ${
              isDarkMode ? "bg-primary" : "bg-surface-border"
            }`}
          >
            <div
              className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${
                isDarkMode ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
        </div>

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
          className="w-full py-4 rounded-2xl bg-danger-bg text-danger font-bold hover:bg-danger-bg/80 transition-colors active:scale-[0.98] dark:bg-danger-bg dark:hover:bg-danger-bg/80"
        >
          Sign Out
        </button>
      </section>
    </div>
  );
}
