export type Booking = {
  id: string;
  customerName: string;
  username?: string;
  email?: string;
  type: "Video" | "Voice" | "Live stream";
  duration: number;
  price: number;
  startAt: string;
  status: "pending" | "confirmed" | "declined";
  meetingUrl?: string;
  service?: string;
  notes?: string;
  message?: string;
  fanSince?: string;
  isFirstBooking?: boolean;
  otherRequests?: number;
  paymentStatus?: "paid" | "pending";
  declineReason?: string;
  declineMessage?: string;
  sendBookingLink?: boolean;
  createdAt?: string;
};

const getCurrentAccountKey = () => {
  const auth = localStorage.getItem("persist:root");

  // Use your actual persisted auth structure if Redux Persist is configured.
  // Otherwise, pass the logged-in user's ID/email into the functions.
  if (!auth) return "guest";

  try {
    const parsed = JSON.parse(auth);
    const authState = JSON.parse(parsed.auth || "{}");

    const accountId = authState.id || authState.email;

    return accountId ? String(accountId).trim().toLowerCase() : "guest";
  } catch {
    return "guest";
  }
};

const getBookingsKey = () => `creator_bookings_${getCurrentAccountKey()}`;

const notifyBookingsUpdated = () => {
  window.dispatchEvent(new Event("creator-bookings-updated"));
};

export const getBookings = (): Booking[] => {
  try {
    const saved = localStorage.getItem(getBookingsKey());

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (booking): booking is Booking =>
        booking &&
        typeof booking.id === "string" &&
        typeof booking.customerName === "string" &&
        typeof booking.startAt === "string" &&
        ["Video", "Voice", "Live stream"].includes(booking.type) &&
        ["pending", "confirmed", "declined"].includes(booking.status),
    );
  } catch (error) {
    console.error("Error reading bookings:", error);
    return [];
  }
};

export const saveBooking = (booking: Booking): void => {
  const bookings = getBookings();

  if (bookings.some((item) => item.id === booking.id)) return;

  localStorage.setItem(
    getBookingsKey(),
    JSON.stringify([...bookings, booking]),
  );

  notifyBookingsUpdated();
};

export const updateBooking = (id: string, changes: Partial<Booking>): void => {
  const bookings = getBookings();

  const updatedBookings = bookings.map((booking) =>
    booking.id === id ? { ...booking, ...changes } : booking,
  );

  localStorage.setItem(getBookingsKey(), JSON.stringify(updatedBookings));

  notifyBookingsUpdated();
};
