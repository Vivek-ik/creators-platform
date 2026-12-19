import { CalendarDays, Phone, Video, CreditCard, Clock3, X } from "lucide-react";
import type { Booking } from "../../utils/BookingsUtils";
import { getValidDate, money } from "../../utils/bookingHelpers";

export function BookingDetailsDrawer({
  booking,
  bookings,
  onClose,
  onAccept,
  onDecline,
}: {
  booking: Booking;
  bookings: Booking[];
  onClose: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const date = getValidDate(booking.startAt);

  if (!date) return null;

  // Match customers by email. Fall back to name if email is unavailable.
  const customerBookings = bookings?.filter((item) => {
    if (item.id === booking.id) return false;

    if (booking.email && item.email) {
      return item.email.toLowerCase() === booking.email.toLowerCase();
    }

    return (
      !booking.email &&
      !item.email &&
      item.customerName.trim().toLowerCase() ===
        booking.customerName.trim().toLowerCase()
    );
  });

  const previousBookings = customerBookings?.filter(
    (item) => item.status === "confirmed" || item.status === "declined",
  );

  const firstBooking = customerBookings?.length === 0;

  const allCustomerDates = [booking, ...customerBookings]
    .map((item) => getValidDate(item.startAt))
    .filter((item): item is Date => item !== null)
    .sort((a, b) => a.getTime() - b.getTime());

  const earliestBooking = allCustomerDates[0];

  const fanSince =
    booking.fanSince ||
    earliestBooking?.toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    });

  // Other pending requests for this exact time.
  const otherRequests = bookings.filter(
    (item) =>
      item.id !== booking.id &&
      item.status === "pending" &&
      new Date(item.startAt).getTime() === date.getTime(),
  ).length;

  // Your public booking form stores the message in `notes`.
  const customerMessage = booking.notes?.trim() || booking.message?.trim();

  const previousCallCount =
    booking.otherRequests !== undefined
      ? booking.otherRequests
      : previousBookings.length;

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-end bg-black/20 backdrop-blur-[1px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        className="flex h-full w-full max-w-[500px] flex-col bg-white shadow-[-10px_0_35px_rgba(0,0,0,0.08)] animate-in slide-in-from-right duration-300"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#e8e8e8] px-7 py-7">
          <div className="flex min-w-0 items-start gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f1f2f6] text-base font-semibold text-[#30303a]">
              {booking.customerName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <h2 className="text-[18px] font-bold leading-6 text-[#191919]">
                {booking.customerName}
              </h2>

              <p className="mt-1 text-[13px] text-[#777]">
                {booking.username
                  ? `@${booking.username}`
                  : booking.email || "Fan"}
                {fanSince ? ` · Fan since ${fanSince}` : ""}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                {firstBooking ? (
                  <span className="rounded-full bg-[#f3f3f5] px-2.5 py-1 text-[10px] font-medium text-[#555]">
                    First-time booking
                  </span>
                ) : (
                  <span className="rounded-full bg-[#f3f3f5] px-2.5 py-1 text-[10px] font-medium text-[#555]">
                    Booked {previousCallCount}{" "}
                    {previousCallCount === 1 ? "call" : "calls"} before
                  </span>
                )}

                <span className="flex items-center gap-1 rounded-full bg-[#fff5e7] px-2.5 py-1 text-[10px] font-semibold text-[#a87824]">
                  <Clock3 size={11} />
                  Respond in 22h
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close booking details"
            onClick={onClose}
            className="ml-3 rounded-full p-1 text-[#777] transition hover:bg-[#f3f3f3] hover:text-black"
          >
            <X size={19} />
          </button>
        </div>

        {/* Scrollable details */}
        <div className="flex-1 space-y-5 overflow-y-auto px-7 py-5">
          {/* Call */}
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f5f6f8] text-[#555]">
              {booking.type === "Voice" ? (
                <Phone size={15} />
              ) : (
                <Video size={15} />
              )}
            </div>

            <div>
              <p className="text-[12px] text-[#888]">Call</p>
              <p className="mt-0.5 text-[13px] font-semibold text-[#191919]">
                {booking.service ||
                  (booking.type === "Video"
                    ? "Video call"
                    : booking.type === "Voice"
                      ? "Audio call"
                      : "Live stream")}
                {" · "}
                {booking.duration} min
              </p>
            </div>
          </div>

          {/* Date and time */}
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f5f6f8] text-[#555]">
              <CalendarDays size={15} />
            </div>

            <div className="min-w-0">
              <p className="text-[12px] text-[#888]">When</p>

              <p className="mt-0.5 text-[13px] font-semibold text-[#191919]">
                {date.toLocaleDateString("en-IN", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  timeZone: "Asia/Kolkata",
                })}
                {" · "}
                {date.toLocaleTimeString("en-IN", {
                  hour: "numeric",
                  minute: "2-digit",
                  timeZone: "Asia/Kolkata",
                })}
                {" – "}
                {new Date(
                  date.getTime() + booking.duration * 60_000,
                ).toLocaleTimeString("en-IN", {
                  hour: "numeric",
                  minute: "2-digit",
                  timeZone: "Asia/Kolkata",
                })}
                {" IST"}
              </p>

              {otherRequests > 0 && (
                <p className="mt-1 text-[11px] leading-5 text-[#5F5F69]">
                  {otherRequests} other request
                  {otherRequests > 1 ? "s" : ""} for this time — the first one
                  you accept gets the slot.
                </p>
              )}
            </div>
          </div>

          {/* Payment */}
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f5f6f8] text-[#555]">
              <CreditCard size={15} />
            </div>

            <div>
              <p className="text-[12px] text-[#888]">Payment</p>

              <p className="mt-0.5 text-[13px] font-semibold text-[#191919]">
                {money(booking.price)}
                {booking.paymentStatus === "paid" ? " paid" : ""}
              </p>

              <p className="mt-1 max-w-[350px] text-[11px] leading-[17px] text-[#5F5F69]">
                {booking.paymentStatus === "paid"
                  ? "Held safely until you accept. Refunded automatically if you decline."
                  : "Payment status has not been confirmed."}
              </p>
            </div>
          </div>

          {/* Customer message */}
          <div className="rounded-xl bg-[#f3f4f7] p-4">
            <p className="text-[11px] font-semibold text-[#666]">
              Message from {booking.customerName.split(" ")[0]}
            </p>

            <p className="mt-2 whitespace-pre-wrap text-[13px] leading-[21px] text-[#333]">
              {customerMessage
                ? `“${customerMessage}”`
                : "No message was provided by this customer."}
            </p>
          </div>
        </div>

        {/* Fixed actions */}
        <div className="flex shrink-0 justify-end gap-3 border-t border-[#e5e5e5] bg-white px-7 py-5">
          <button
            type="button"
            onClick={onDecline}
            className="h-11 rounded-xl border border-[#d94b4b] px-5 text-[13px] font-semibold text-[#d94b4b] transition hover:bg-[#fff5f5]"
          >
            Decline
          </button>

          <button
            type="button"
            onClick={onAccept}
            className="h-11 rounded-xl bg-[#19181d] px-6 text-[13px] font-semibold text-white transition hover:bg-black"
          >
            Accept
          </button>
        </div>
      </aside>
    </div>
  );
}
