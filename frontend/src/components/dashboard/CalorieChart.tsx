import React from "react";

export function CalorieChart({ caloriesConsumed, goal }: { caloriesConsumed: number, goal: number }) {
  const radius = 60;
  const circumference = radius * Math.PI; // Semi-circle circumference
  const percent = Math.min(caloriesConsumed / goal, 1);
  const strokeDashoffset = circumference - percent * circumference;

  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className="relative w-48 h-24 overflow-hidden">
        <svg
          className="w-full h-full transform"
          viewBox="0 0 140 70"
        >
          {/* Background track */}
          <path
            d="M 10 70 A 60 60 0 0 1 130 70"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Progress track */}
          <path
            d="M 10 70 A 60 60 0 0 1 130 70"
            fill="none"
            stroke="#3b82f6"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 text-center pb-2">
          <p className="text-3xl font-bold text-gray-900">{Math.max(0, goal - caloriesConsumed)}</p>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Kcal Left</p>
        </div>
      </div>
      <div className="flex w-full justify-between px-8 text-sm text-gray-600 mt-2">
        <div className="text-center">
          <p className="font-semibold">{caloriesConsumed}</p>
          <p className="text-xs">Eaten</p>
        </div>
        <div className="text-center">
          <p className="font-semibold">{goal}</p>
          <p className="text-xs">Goal</p>
        </div>
      </div>
    </div>
  );
}
