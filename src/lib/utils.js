import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Convert days + time into a Supabase cron expression
 * @param {number} days - Interval in days (e.g., 2 for every 2 days)
 * @param {string} time - Time in HH:MM (24-hour format, e.g. "14:15" for 2:15 PM)
 * @returns {string|null} Cron expression
 */
export const convertToCronExpression = (days, time) => {
  if (!days || !time) return null;

  const [hours, minutes] = time.split(":").map(Number);

  if (
    isNaN(days) ||
    days < 1 ||
    isNaN(hours) ||
    hours < 0 ||
    hours > 23 ||
    isNaN(minutes) ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error("Invalid input: days must be >=1, time must be HH:MM (24-hour)");
  }

  // Format: minute hour day month weekday
  return `${minutes} ${hours} */${days} * *`;
};
