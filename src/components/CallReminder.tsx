import { useEffect, useMemo, useState } from "react";
import { Video, X, Clock3 } from "lucide-react";
import { getBookings, type Booking } from "../utils/BookingsUtils";

const REMINDER_MINUTES = 10;

const getValidDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatTime = (date: Date) =>
  date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

export default function CallReminder() {
  const [bookings, setBookings] = useState<Booking[]>(() => getBookings());
  const [now, setNow] = useState(Date.now());
  const [snoozedUntil, setSnoozedUntil] = useState<Record<string, number>>({});
  const [dismissedLive, setDismissedLive] = useState<string[]>([]);

  useEffect(() => {
    const refresh = () => {
      setBookings(getBookings());
      setNow(Date.now());
    };

    refresh();

    const interval = window.setInterval(refresh, 1000);

    window.addEventListener("storage", refresh);
    window.addEventListener("creator-bookings-updated", refresh);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("creator-bookings-updated", refresh);
    };
  }, []);

  const activeCall = useMemo(() => {
    const confirmed = bookings
      .filter((booking) => booking.status === "confirmed")
      .map((booking) => ({
        booking,
        date: getValidDate(booking.startAt),
      }))
      .filter(
        (
          item,
        ): item is {
          booking: Booking;
          date: Date;
        } => Boolean(item.date),
      )
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    // An ongoing call takes priority.
    const live = confirmed.find(({ booking, date }) => {
      const start = date.getTime();
      const end = start + booking.duration * 60_000;
      return now >= start && now < end;
    });

    if (live) return { ...live, status: "live" as const };

    // Otherwise, find the next call within the reminder window.
    const upcoming = confirmed.find(({ date }) => {
      const minutesUntil = (date.getTime() - now) / 60_000;
      return minutesUntil > 0 && minutesUntil <= REMINDER_MINUTES;
    });

    if (upcoming) return { ...upcoming, status: "upcoming" as const };

    return null;
  }, [bookings, now]);

  if (!activeCall) return null;

  const { booking, date, status } = activeCall;
  const isLive = status === "live";
  const minutesUntil = Math.max(0, Math.ceil((date.getTime() - now) / 60_000));

  if (isLive && dismissedLive.includes(booking.id)) return null;

  if (!isLive && (snoozedUntil[booking.id] ?? 0) > now) {
    return null;
  }

  const openLobby = () => {
    if (!booking.meetingUrl) {
      window.alert("The meeting link is not available yet.");
      return;
    }

    window.open(booking.meetingUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed right-6 top-6 z-[100] w-[min(360px,calc(100vw-32px))]">
      <div className="rounded-[18px] border border-[#e8e8e8] bg-white p-4 shadow-[0_12px_40px_rgba(0,0,0,0.14)]">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f3f4f6] text-sm font-semibold text-[#292929]">
            {booking.customerName.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">
            {isLive ? (
              <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.08em] text-[#d94747]">
                <span className="h-2 w-2 rounded-full bg-[#d94747]" />
                LIVE NOW
              </p>
            ) : (
              <p className="text-[10px] font-bold tracking-[0.08em] text-[#777]">
                STARTS IN {minutesUntil} MIN
              </p>
            )}

            <h3 className="mt-1 text-[14px] font-bold leading-[18px] text-[#191919]">
              {isLive
                ? `${booking.customerName} is waiting — your call has started`
                : `Your call with ${booking.customerName} is coming up`}
            </h3>

            <p className="mt-1 text-[11px] text-[#777]">
              {booking.customerName} · {booking.type} · {booking.duration} min
            </p>
          </div>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => {
              if (isLive) {
                setDismissedLive((current) => [...current, booking.id]);
              } else {
                setSnoozedUntil((current) => ({
                  ...current,
                  [booking.id]: date.getTime(),
                }));
              }
            }}
            className="shrink-0 text-[#5F5F69] transition hover:text-[#333]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-3 flex gap-2">
          {isLive ? (
            <>
              <button
                type="button"
                onClick={() =>
                  setDismissedLive((current) => [...current, booking.id])
                }
                className="h-9 flex-1 rounded-[10px] border border-[#dedede] bg-white text-[12px] font-semibold text-[#222] transition hover:bg-[#f7f7f7]"
              >
                Dismiss
              </button>

              <button
                type="button"
                onClick={openLobby}
                className="flex h-9 flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#d94747] text-[12px] font-semibold text-white transition hover:bg-[#c83d3d]"
              >
                <Video size={14} />
                Join now
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() =>
                  setSnoozedUntil((current) => ({
                    ...current,
                    [booking.id]: now + 5 * 60_000,
                  }))
                }
                className="h-9 flex-1 rounded-[10px] border border-[#dedede] bg-white text-[12px] font-semibold text-[#222] transition hover:bg-[#f7f7f7]"
              >
                Remind me in 5 min
              </button>

              <button
                type="button"
                onClick={openLobby}
                className="flex h-9 flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#19191d] text-[12px] font-semibold text-white transition hover:bg-black"
              >
                <Video size={14} />
                Open lobby
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
