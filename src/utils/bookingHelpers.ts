import { Booking } from "./BookingsUtils";

export const formatTime = (date: Date) =>
  date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

export const formatCountdown = (targetTime: number, now: number) => {
  const minutes = Math.max(0, Math.ceil((targetTime - now) / 60_000));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0) {
    return `${hours}h ${remainingMinutes}m`;
  }

  return `${remainingMinutes} min`;
};

export const getResponseDeadline = (booking: Booking) => {
  const start = new Date(booking.startAt).getTime();

  // Older bookings without createdAt use the call-based deadline.
  const created = booking.createdAt
    ? new Date(booking.createdAt).getTime()
    : NaN;

  const deadlineFromRequest = Number.isNaN(created)
    ? Infinity
    : created + 48 * 60 * 60 * 1000;

  const deadlineBeforeCall = start - 2 * 60 * 60 * 1000;

  return Math.min(deadlineFromRequest, deadlineBeforeCall);
};

export const getResponseLabel = (booking: Booking, now: number) => {
  const remaining = getResponseDeadline(booking) - now;

  if (remaining <= 0) return "Expired";

  const totalMinutes = Math.ceil(remaining / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0) {
    return `Respond in ${hours}h ${minutes}m`;
  }

  return `Respond in ${minutes}m`;
};

export const formatBookingDate = (date: Date) =>
  date.toLocaleDateString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

export const money = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export const getValidDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};
