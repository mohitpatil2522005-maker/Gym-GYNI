

export function MacroProgress({ label, value, goal, colorClass }: { label: string, value: number, goal: number, colorClass: string }) {
  const percent = Math.min((value / (goal || 1)) * 100, 100);
  const left = Math.max(0, goal - value);

  return (
    <div className="flex flex-col bg-surface border border-surface-border rounded-3xl p-5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)] dark:shadow-[inset_0_2px_10px_rgba(255,255,255,0.03)] flex-1 hover:border-primary/20 transition-colors">
      <div className="flex flex-col mb-4">
        <span className="text-xl font-black text-ink">{left}g</span>
        <span className="text-[10px] text-ink-muted font-bold uppercase tracking-widest mt-1">{label} left</span>
      </div>
      <div className="h-2 w-full bg-surface-border/50 rounded-full overflow-hidden mt-auto shadow-inner">
        <div
          className={`h-full ${colorClass} transition-all duration-700 ease-out`}
          style={{ width: `${percent}%` }}
        ></div>
      </div>
    </div>
  );
}
