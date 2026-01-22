import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  highlight?: boolean;
}

export function Card({ children, className, highlight = false }: CardProps) {
  return (
    <div
      className={cn(
        "p-padding-large rounded-medium border transition-all",
        highlight
          ? "bg-light-accent-2 dark:bg-dark-accent-2 border-light-accent-1 dark:border-dark-accent-1"
          : "bg-light-surface-2 dark:bg-dark-surface-2 border-light-surface-3 dark:border-dark-surface-3 shadow-light-short dark:shadow-dark-short hover:-translate-y-1 hover:shadow-light-medium dark:hover:shadow-dark-medium",
        className,
      )}
    >
      {children}
    </div>
  );
}
