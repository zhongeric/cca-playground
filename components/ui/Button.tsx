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
        "font-basel-grotesk transition-colors inline-flex items-center justify-center bg-transparent cursor-pointer",
        // Variants
        variant === "primary" &&
          "text-light-accent-1 dark:text-dark-accent-1 hover:text-light-accent-1-hovered dark:hover:text-dark-accent-1-hovered",
        variant === "secondary" &&
          "text-light-neutral-1 dark:text-dark-neutral-1 hover:text-light-neutral-2 dark:hover:text-dark-neutral-2",
        variant === "tertiary" &&
          "text-light-neutral-2 dark:text-dark-neutral-2 hover:text-light-neutral-1 dark:hover:text-dark-neutral-1",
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
