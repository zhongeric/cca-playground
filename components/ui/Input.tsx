import { forwardRef, InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full px-4 py-3 rounded-medium",
          "bg-light-surface-2 dark:bg-dark-surface-2",
          "border transition-colors",
          error
            ? "border-light-status-critical dark:border-dark-status-critical"
            : "border-light-surface-3 dark:border-dark-surface-3 hover:border-light-neutral-2 dark:hover:border-dark-neutral-2",
          "text-light-neutral-1 dark:text-dark-neutral-1",
          "placeholder:text-light-neutral-2 dark:placeholder:text-dark-neutral-2",
          "focus:outline-none focus:ring-2 focus:ring-light-accent-1 dark:focus:ring-dark-accent-1",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
