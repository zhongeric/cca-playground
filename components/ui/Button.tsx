import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "tertiary";
  size?: "small" | "medium" | "large";
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "medium",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "rounded-medium font-basel-grotesk transition-colors inline-flex items-center justify-center",
        // Variants
        variant === "primary" &&
          "bg-light-accent-1 dark:bg-dark-accent-1 text-white hover:bg-light-accent-1-hovered dark:hover:bg-dark-accent-1-hovered",
        variant === "secondary" &&
          "bg-light-accent-2 dark:bg-dark-accent-2 text-light-accent-1 dark:text-dark-accent-1 hover:bg-light-accent-2-hovered dark:hover:bg-dark-accent-2-hovered",
        variant === "tertiary" &&
          "bg-light-surface-2 dark:bg-dark-surface-2 text-light-neutral-1 dark:text-dark-neutral-1 hover:bg-light-surface-2-hovered dark:hover:bg-dark-surface-2-hovered border border-light-surface-3 dark:border-dark-surface-3",
        // Sizes
        size === "small" &&
          "px-padding-small py-padding-x-small button-label-4",
        size === "medium" &&
          "px-padding-medium py-padding-small button-label-3",
        size === "large" && "px-padding-large py-padding-medium button-label-2",
        // Disabled
        props.disabled && "opacity-50 cursor-not-allowed",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
