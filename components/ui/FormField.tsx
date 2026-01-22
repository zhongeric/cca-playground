import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  children: ReactNode;
  className?: string;
}

/**
 * Wrapper component for form fields that provides consistent spacing.
 */
export function FormField({ children, className }: FormFieldProps) {
  return <div className={cn("space-y-1", className)}>{children}</div>;
}
