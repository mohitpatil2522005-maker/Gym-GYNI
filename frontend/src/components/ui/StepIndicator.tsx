interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels: string[];
}

export function StepIndicator({
  currentStep,
  totalSteps,
  labels,
}: StepIndicatorProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {Array.from({ length: totalSteps }, (_, i) => {
          const step = i + 1;
          const isActive = step === currentStep;
          const isComplete = step < currentStep;

          return (
            <div key={step} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
                    isActive || isComplete
                      ? "bg-accent text-white"
                      : "border border-surface-border bg-white text-ink-muted"
                  }`}
                >
                  {isComplete ? "✓" : step}
                </div>
                <span className="mt-2 hidden text-xs text-ink-muted sm:block">
                  {labels[i]}
                </span>
              </div>
              {step < totalSteps && (
                <div
                  className={`mx-2 h-px flex-1 ${
                    isComplete ? "bg-accent" : "bg-surface-border"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-center text-xs text-ink-muted sm:hidden">
        Step {currentStep} of {totalSteps}: {labels[currentStep - 1]}
      </p>
    </div>
  );
}
