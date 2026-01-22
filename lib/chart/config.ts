/**
 * Chart configuration and theming for Recharts.
 * Applies Uniswap design system to chart elements.
 */

/**
 * Chart colors mapped from Uniswap design tokens.
 * Uses CSS variables for automatic theme switching.
 */
export const chartColors = {
  // Primary line color
  primary: "#FF007A", // Uniswap pink
  // Grid and axis colors
  grid: "var(--chart-grid)",
  axis: "var(--chart-axis)",
  // Text colors
  text: "var(--chart-text)",
  textSecondary: "var(--chart-text-secondary)",
  // Tooltip colors
  tooltipBg: "var(--chart-tooltip-bg)",
  tooltipBorder: "var(--chart-tooltip-border)",
};

/**
 * Responsive chart heights based on breakpoints.
 */
export const chartResponsive = {
  mobile: 300,
  tablet: 400,
  desktop: 500,
};

/**
 * Format large numbers for display (e.g., 1000000 -> "1M").
 * Converts from wei (with 18 decimals) to token amounts.
 */
export function formatNumber(value: number | bigint): string {
  // Convert from wei to tokens (divide by 10^18)
  const num =
    typeof value === "bigint"
      ? Number(value / BigInt(10 ** 18))
      : value / 10 ** 18;

  if (num >= 1e9) {
    // Format billions with 1-2 sig figs
    const billions = num / 1e9;
    if (billions >= 10) {
      return Math.round(billions) + "B";
    }
    return billions.toFixed(1) + "B";
  }
  if (num >= 1e6) {
    // Format millions with 1-2 sig figs
    const millions = num / 1e6;
    if (millions >= 100) {
      return Math.round(millions) + "M";
    }
    if (millions >= 10) {
      return millions.toFixed(0) + "M";
    }
    return millions.toFixed(1) + "M";
  }
  if (num >= 1e3) {
    return Math.round(num / 1e3) + "K";
  }
  return Math.round(num).toString();
}

/**
 * Format block numbers for display.
 */
export function formatBlockNumber(value: number | bigint): string {
  const num = typeof value === "bigint" ? Number(value) : value;
  return num.toLocaleString();
}
