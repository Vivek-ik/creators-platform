import type { Booking } from "../../utils/BookingsUtils";
import { formatTime, formatCountdown, getValidDate } from "../../utils/bookingHelpers";
import { JoinButton } from "./JoinButton";

export function NextCallCard({ booking, now }: { booking: Booking; now: number }) {
  const date = getValidDate(booking.startAt);
  if (!date) return null;

  const start = date.getTime();
  const end = start + booking.duration * 60_000;
  const live = now >= start && now < end;

  const minutesUntil = Math.max(0, Math.ceil((start - now) / 60_000));

  return (
    <div className="rounded-[16px] bg-[#19181d] p-5 text-white">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] text-[#d4d2da]">
          {live ? "Live now" : "Next call"}
        </span>

        <span className="text-[10px] text-[#d4d2da]">
          {live
            ? `Started ${Math.max(0, Math.floor((now - start) / 60_000))} min ago`
            : `in ${formatCountdown(start, now)}`}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-[15px] font-semibold">
          {booking.customerName.charAt(0).toUpperCase()}
        </div>

        <div>
          <p className="text-sm font-semibold">{booking.customerName}</p>

          <p className="mt-1 text-[12px] text-[#c4c2ca]">
            Today · {formatTime(date)} · {booking.type} · {booking.duration} min
          </p>
        </div>
      </div>

      <JoinButton booking={booking} live={live} now={now} />

      <p className="mt-3 text-[10px] text-[#aaa8b1]">
        {live
          ? "Your call is currently in progress."
          : "You can join 10 minutes before the call."}
      </p>
    </div>
  );
}
