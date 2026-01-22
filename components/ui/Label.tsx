import { LabelHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export function Label({ className, required, children, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        "block button-label-3 text-light-neutral-1 dark:text-dark-neutral-1 mb-2",
        className,
      )}
      {...props}
    >
      {children}
      {required && (
        <span className="text-light-status-critical dark:text-dark-status-critical ml-1">
          *
        </span>
      )}
    </label>
  );
}
