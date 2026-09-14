

export function CalorieChart({ caloriesConsumed, goal }: { caloriesConsumed: number, goal: number }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const percent = Math.min(caloriesConsumed / goal, 1);
  const strokeDashoffset = circumference - percent * circumference;
  const left = Math.max(0, goal - caloriesConsumed);

  return (
    <div className="flex items-center justify-between py-2 mb-4">
      <div className="flex flex-col">
        <span className="text-4xl font-extrabold text-ink tracking-tight">{left}</span>
        <span className="text-sm text-ink-muted font-medium mt-1">Calories left</span>
      </div>
      <div className="relative w-24 h-24">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="var(--color-surface-border)" strokeWidth="8" />
          <circle 
            cx="50" cy="50" r="40" fill="none" stroke="var(--color-accent)" strokeWidth="8" strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl">🔥</span>
        </div>
      </div>
    </div>
  );
}
