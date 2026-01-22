/**
 * Block time utilities for converting block numbers to approximate datetimes.
 * Ethereum has ~12 second block times on average.
 */

const ETHEREUM_BLOCK_TIME_SECONDS = 12;

/**
 * Calculate the approximate datetime for a given block number.
 *
 * @param targetBlock - The block number to calculate datetime for
 * @param currentBlock - The current block number
 * @param currentTime - The current time (defaults to now)
 * @returns Approximate Date object for the target block
 */
export function getBlockApproximateTime(
  targetBlock: bigint,
  currentBlock: bigint,
  currentTime: Date = new Date(),
): Date {
  const blockDelta = Number(targetBlock - currentBlock);
  const secondsDelta = blockDelta * ETHEREUM_BLOCK_TIME_SECONDS;
  const millisecondsDelta = secondsDelta * 1000;

  return new Date(currentTime.getTime() + millisecondsDelta);
}

/**
 * Format a date to a human-readable string.
 *
 * @param date - Date to format
 * @returns Formatted string like "Jan 22, 2026 3:45 PM"
 */
export function formatBlockTime(date: Date): string {
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Get a relative time description for a date.
 *
 * @param date - Date to describe
 * @param now - Current time (defaults to now)
 * @returns String like "in 2 hours" or "2 days ago"
 */
export function getRelativeTimeDescription(
  date: Date,
  now: Date = new Date(),
): string {
  const diffMs = date.getTime() - now.getTime();
  const diffSeconds = Math.abs(Math.floor(diffMs / 1000));
  const isPast = diffMs < 0;

  if (diffSeconds < 60) {
    return isPast ? "just now" : "in a few seconds";
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    const unit = diffMinutes === 1 ? "minute" : "minutes";
    return isPast ? `${diffMinutes} ${unit} ago` : `in ${diffMinutes} ${unit}`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    const unit = diffHours === 1 ? "hour" : "hours";
    return isPast ? `${diffHours} ${unit} ago` : `in ${diffHours} ${unit}`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    const unit = diffDays === 1 ? "day" : "days";
    return isPast ? `${diffDays} ${unit} ago` : `in ${diffDays} ${unit}`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  const unit = diffMonths === 1 ? "month" : "months";
  return isPast ? `${diffMonths} ${unit} ago` : `in ${diffMonths} ${unit}`;
}
