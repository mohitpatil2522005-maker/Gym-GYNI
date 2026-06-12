

export function MacroProgress({ label, value, goal, colorClass }: { label: string, value: number, goal: number, colorClass: string }) {
  const percent = Math.min((value / (goal || 1)) * 100, 100);
  const left = Math.max(0, goal - value);

  return (
    <div className="flex flex-col border border-gray-100 rounded-3xl p-5 bg-white shadow-sm flex-1">
      <div className="flex flex-col mb-4">
        <span className="text-xl font-bold text-gray-900">{left}g</span>
        <span className="text-xs text-gray-500 font-medium mt-0.5">{label} left</span>
      </div>
      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden mt-auto">
        <div
          className={`h-full ${colorClass} transition-all duration-500`}
          style={{ width: `${percent}%` }}
        ></div>
      </div>
    </div>
  );
}
