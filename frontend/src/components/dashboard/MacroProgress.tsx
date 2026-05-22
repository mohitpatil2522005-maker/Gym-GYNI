import React from "react";

export function MacroProgress({ label, value, goal, colorClass }: { label: string, value: number, goal: number, colorClass: string }) {
  const percent = Math.min((value / (goal || 1)) * 100, 100);

  return (
    <div className="flex flex-col space-y-1">
      <div className="flex justify-between text-xs font-medium">
        <span className="text-gray-600">{label}</span>
        <span className="text-gray-900">{value} / {goal}g</span>
      </div>
      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${colorClass} transition-all duration-500`}
          style={{ width: `${percent}%` }}
        ></div>
      </div>
    </div>
  );
}
