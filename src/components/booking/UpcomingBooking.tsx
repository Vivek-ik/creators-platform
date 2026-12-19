import { Video, Phone, Radio, Clock3, MoreHorizontal } from "lucide-react";
import { updateBooking, type Booking } from "../../utils/BookingsUtils";
import { formatTime, formatCountdown, money, getValidDate } from "../../utils/bookingHelpers";
import { JoinButton } from "./JoinButton";

export function UpcomingBooking({
  booking,
  now,
  onViewDetails,
}: {
  booking: Booking;
  now: number;
  onViewDetails: () => void;
}) {
  const date = getValidDate(booking.startAt);
  if (!date) return null;

  const start = date.getTime();
  const end = start + booking.duration * 60_000;
  const live = now >= start && now < end;

  const minutesUntil = Math.max(0, Math.ceil((start - now) / 60_000));
  const today = new Date(now).toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  const bookingDay = date.toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  const isToday = today === bookingDay;

  const dateLabel = isToday
    ? "TODAY"
    : date
        .toLocaleDateString("en-IN", {
          weekday: "short",
          timeZone: "Asia/Kolkata",
        })
        .toUpperCase();

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-[#e5e5e5] p-3 last:border-b-0">
      <div
        className={`grid h-[50px] w-[52px] shrink-0 place-items-center rounded-xl ${
          isToday || live
            ? "bg-[#19181d] text-white"
            : "bg-[#f4f5f7] text-[#333]"
        }`}
      >
        <span className="text-[10px] uppercase">
          {live ? "LIVE" : dateLabel}
        </span>

        <span className="text-lg font-bold leading-5">{date.getDate()}</span>
      </div>

      <div className="min-w-[120px] flex-1">
        <p className="text-xs font-bold">{booking.customerName}</p>

        <p className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-[#777]">
          {booking.type === "Voice" ? (
            <Phone size={10} />
          ) : booking.type === "Live stream" ? (
            <Radio size={10} />
          ) : (
            <Video size={10} />
          )}
          {formatTime(date)} · {booking.type} · {booking.duration} min ·{" "}
          {money(booking.price)}
        </p>
      </div>

      {live ? (
        <>
          <span className="rounded-full bg-[#fff0f0] px-2.5 py-1 text-[10px] font-semibold text-[#d94b4b]">
            ● Live
          </span>
          <JoinButton booking={booking} live now={now} />
        </>
      ) : (
        <>
          {isToday && (
            <span className="flex items-center gap-1 whitespace-nowrap text-[11px] text-[#333]">
              <Clock3 size={12} />
              Starts in {formatCountdown(start, now)}
            </span>
          )}

          {minutesUntil <= 10 ? (
            <JoinButton booking={booking} now={now} />
          ) : (
            <button
              type="button"
              onClick={onViewDetails}
              className="rounded-lg border border-[#dedede] px-4 py-2 text-[11px] font-semibold hover:bg-gray-50"
            >
              Details
            </button>
          )}
        </>
      )}

      <button
        type="button"
        aria-label="More booking options"
        onClick={() => {
          const shouldCancel = window.confirm(
            `Decline the booking with ${booking.customerName}?`,
          );

          if (shouldCancel) {
            updateBooking(booking.id, { status: "declined" });
          }
        }}
        className="rounded-md p-1 text-[#888] hover:bg-gray-100"
      >
        <MoreHorizontal size={17} />
      </button>
    </div>
  );
}
