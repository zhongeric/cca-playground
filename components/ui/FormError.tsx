import { cn } from "@/lib/utils";

export interface FormErrorProps {
  message?: string;
  className?: string;
}

export function FormError({ message, className }: FormErrorProps) {
  if (!message) return null;

  return (
    <p
      className={cn(
        "mt-2 body-3 text-light-status-critical dark:text-dark-status-critical",
        className,
      )}
    >
      {message}
    </p>
  );
}
