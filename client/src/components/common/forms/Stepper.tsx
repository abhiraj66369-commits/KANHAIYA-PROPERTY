import { Check } from "lucide-react";
import { clsx } from "clsx";

export interface Step {
  label: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: number; // 0-indexed
}

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <ol className="mb-8 flex items-center">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;
        return (
          <li key={step.label} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <span
                className={clsx(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-150",
                  isCompleted && "bg-success-600 text-white",
                  isActive && "bg-primary-600 text-white",
                  !isCompleted && !isActive && "bg-surface-0 border border-border-200 text-ink-600"
                )}
              >
                {isCompleted ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
              </span>
              <span
                className={clsx(
                  "text-sm font-medium",
                  isActive ? "text-primary-600" : isCompleted ? "text-ink-900" : "text-ink-600"
                )}
              >
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={clsx(
                  "mx-4 h-0.5 flex-1 transition-colors duration-300",
                  isCompleted ? "bg-success-600" : "bg-border-200"
                )}
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
