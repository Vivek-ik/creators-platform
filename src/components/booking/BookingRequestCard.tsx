import { useState } from "react";
import { CalendarDays, Video, Phone, Radio, Clock3, ChevronRight } from "lucide-react";
import { updateBooking, type Booking } from "../../utils/BookingsUtils";
import { formatTime, formatBookingDate, money, getValidDate, getResponseLabel } from "../../utils/bookingHelpers";

export function BookingRequestCard({
  booking,
  now,
  onUpdate,
  onViewDetails,
  onDecline,
  selected,
}: {
  booking: Booking;
  now: number;
  onUpdate: () => void;
  onDecline: () => void;
  onViewDetails: () => void;
  selected: boolean;
}) {
  const [updating, setUpdating] = useState(false);
  const date = getValidDate(booking.startAt);

  const handleStatusUpdate = (status: Booking["status"]) => {
    setUpdating(true);

    updateBooking(booking.id, { status });
    onUpdate();

    setUpdating(false);
  };

  if (!date) return null;

  return (
    <article
      className={`rounded-xl border bg-white p-4 transition ${
        selected ? "border-2 border-[#19181d] p-[15px]" : "border-[#dedede]"
      }`}
    >
      {" "}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#f2f2f4] text-[11px] font-semibold">
            {booking.customerName.charAt(0).toUpperCase()}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[15px] font-bold">{booking.customerName}</p>

              <span className="flex items-center gap-1 text-[11px] text-[#777]">
                {booking.type === "Voice" ? (
                  <Phone size={11} />
                ) : booking.type === "Live stream" ? (
                  <Radio size={11} />
                ) : (
                  <Video size={11} />
                )}
                {booking.type} · {booking.duration} min
              </span>
            </div>

            <p className="mt-1 text-[13px] text-[#888]">
              {booking.username ? `@${booking.username} · ` : ""}
              {booking.username ? "Booking request" : "New booking request"}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-sm font-bold">{money(booking.price)}</p>

          <span className="mt-1 inline-block rounded-full bg-[#fff6e7] px-2 py-1 text-[10px] text-[#a87824]">
            <Clock3 size={10} className="mr-1 inline" />
            {getResponseLabel(booking, now)}
          </span>
        </div>
      </div>
      <p className="mt-4 flex items-center gap-2 text-[13px] font-medium text-[#353241]">
        <CalendarDays size={12} />
        {formatBookingDate(date)} · {formatTime(date)} -{" "}
        {formatTime(
          new Date(date.getTime() + booking.duration * 60 * 1000),
        )}{" "}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onViewDetails}
          className="flex items-center gap-1 text-[13px] font-medium text-[#333] hover:text-black"
        >
          View details <ChevronRight size={13} />
        </button>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={updating}
            onClick={onDecline}
            className="rounded-lg border border-[#dedede] px-4 py-2 text-[11px] font-semibold transition hover:bg-gray-50 disabled:opacity-50"
          >
            Decline
          </button>

          <button
            type="button"
            disabled={updating}
            onClick={() => handleStatusUpdate("confirmed")}
            className="rounded-lg bg-[#19181d] px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-black disabled:opacity-50"
          >
            Accept
          </button>
        </div>
      </div>
    </article>
  );
}
