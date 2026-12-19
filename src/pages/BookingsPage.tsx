import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Video,
  Phone,
  Radio,
  TrendingUp,
  Clock3,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
  Handshake,
  MoreHorizontal,
  CreditCard,
  X,
  ExternalLink,
  Link2,
} from "lucide-react";

import {
  getBookings,
  updateBooking,
  type Booking,
} from "../utils/BookingsUtils";

import { useAppSelector } from "../app/hooks";

const formatTime = (date: Date) =>
  date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

const formatCountdown = (targetTime: number, now: number) => {
  const minutes = Math.max(0, Math.ceil((targetTime - now) / 60_000));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0) {
    return `${hours}h ${remainingMinutes}m`;
  }

  return `${remainingMinutes} min`;
};

const getResponseDeadline = (booking: Booking) => {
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

const getResponseLabel = (booking: Booking, now: number) => {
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

const formatBookingDate = (date: Date) =>
  date.toLocaleDateString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

const money = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const getValidDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export function BookingsPage() {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth);

  const username = user.username || "creator";

  const bookingUrl = `${window.location.origin}/book/${username}`;
  const [bookings, setBookings] = useState<Booking[]>(() => getBookings());
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [bookingTab, setBookingTab] = useState<"Fans" | "Brands">("Fans");
  const [decliningBooking, setDecliningBooking] = useState<Booking | null>(
    null,
  );

  const [toast, setToast] = useState<{
    message: string;
    booking: Booking;
  } | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const refresh = () => {
      setBookings(getBookings());
      setNow(Date.now());
    };

    const interval = window.setInterval(refresh, 1000);

    window.addEventListener("creator-bookings-updated", refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("creator-bookings-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const validBookings = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          getValidDate(booking.startAt) &&
          booking.duration > 0 &&
          booking.duration <= 1440,
      ),
    [bookings],
  );
  console.log("validBookings", validBookings);

  const pending = validBookings
    .filter((booking) => booking.status === "pending")
    .sort(
      (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
    );

  const confirmed = validBookings
    .filter((booking) => booking.status === "confirmed")
    .sort(
      (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
    );

  const liveCalls = confirmed.filter((booking) => {
    const start = new Date(booking.startAt).getTime();
    const end = start + booking.duration * 60_000;
    return now >= start && now < end;
  });

  const upcoming = confirmed.filter(
    (booking) => new Date(booking.startAt).getTime() > now,
  );

  const nextCall = liveCalls[0] || upcoming[0];

  const handleCancelAllUpcoming = () => {
    if (upcoming.length === 0) return;

    const confirmed = window.confirm(
      `Are you sure you want to cancel all ${upcoming.length} upcoming calls?`,
    );

    if (!confirmed) return;

    upcoming.forEach((booking) => {
      updateBooking(booking.id, { status: "declined" });
    });

    setBookings(getBookings());
  };

  const stats = [
    {
      label: "Total live streams",
      value: validBookings.filter((b) => b.type === "Live stream").length,
    },
    {
      label: "Total video calls",
      value: validBookings.filter((b) => b.type === "Video").length,
    },
    {
      label: "Total audio calls",
      value: validBookings.filter((b) => b.type === "Voice").length,
    },
    {
      label: "Total bookings",
      value: validBookings.length,
    },
  ];

  // Show the setup screen until a customer actually books.
  if (validBookings.length === 0) {
    return <EmptyBookingsState />;
  }

  return (
    <div className="w-full space-y-5">
      {/* Page heading */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#191919]">
            Bookings
          </h1>

          <p className="mt-1 text-sm text-[#777]">
            Manage 1:1 call requests from fans and brands, and your upcoming
            calls.
          </p>
        </div>

        <button
          onClick={() => navigate("/dashboard/availability")}
          className="flex h-10 items-center gap-2 rounded-xl border border-[#dedede] bg-white px-4 text-xs font-semibold transition hover:bg-gray-50"
        >
          <CalendarDays size={14} />
          Manage availability & Pricing
        </button>
      </header>

      <div className="mt-6 inline-flex rounded-xl border border-[#dedede] bg-[#f5f5f5] p-1">
        {(["Brands", "Fans"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setBookingTab(tab)}
            className={`rounded-lg px-5 py-2 text-xs font-semibold transition ${
              bookingTab === tab
                ? "bg-[#19181d] text-white shadow-sm"
                : "text-[#777] hover:text-[#19181d]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#e5e5e5] bg-white p-2.5"
          >
            <div className="rounded-lg bg-[#f5f5f5] px-3 py-2">
              <div className="flex items-center gap-2 text-xs text-[#777]">
                <Radio size={13} className="text-[#8d70a7]" />
                {stat.label}
              </div>

              <p className="mt-1 text-lg font-bold text-[#191919]">
                {stat.value.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-1.5 px-1 text-xs text-[#5F5F69]">
              <TrendingUp size={14} className="text-[#4d9b62]" />
              <span className="font-semibold text-[#4d9b62]">
                {stat.value.toLocaleString("en-IN")}
              </span>
              total
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-[#e5e5e5]" />

      {/* Main dashboard */}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        {" "}
        {/* Left side */}
        <div className="min-w-0 space-y-6">
          {/* Pending booking requests */}
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-[10px] font-bold tracking-[0.12em] text-[#777]">
                  NEEDS YOUR RESPONSE
                </h2>

                <span className="rounded-full bg-[#f3f3f3] px-2 py-0.5 text-[10px] font-semibold">
                  {pending.length}
                </span>
              </div>

              <p className="text-[10px] text-[#5F5F69]">
                Unanswered requests expire after 48h, or 2h before the call
              </p>
            </div>

            {pending.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#dedede] p-5 text-center text-xs text-[#5F5F69]">
                You're all caught up. No pending requests.
              </div>
            ) : (
              <div className="space-y-3">
                {pending.map((booking) => (
                  <BookingRequestCard
                    key={booking.id}
                    booking={booking}
                    now={now}
                    selected={selectedBooking?.id === booking.id}
                    onViewDetails={() => setSelectedBooking(booking)}
                    onDecline={() => setDecliningBooking(booking)}
                    onUpdate={() => {
                      setBookings(getBookings());
                      setSelectedBooking(null);
                    }}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Upcoming bookings */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-[10px] font-bold tracking-[0.12em] text-[#777]">
                  UPCOMING
                </h2>

                <span className="rounded-full bg-[#f3f3f3] px-2 py-0.5 text-[10px] font-semibold">
                  {upcoming.length + liveCalls.length}
                </span>
              </div>
            </div>

            {upcoming.length === 0 && liveCalls.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#dedede] p-5 text-center text-xs text-[#5F5F69]">
                No upcoming calls yet.
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-[#dedede] bg-white">
                {[...liveCalls, ...upcoming].map((booking) => (
                  <UpcomingBooking
                    key={booking.id}
                    booking={booking}
                    now={now}
                    onViewDetails={() => setSelectedBooking(booking)}
                  />
                ))}
              </div>
            )}
          </section>
          {upcoming.length > 0 && (
            <div className="flex justify-center pt-5">
              <button
                type="button"
                onClick={handleCancelAllUpcoming}
                className="rounded-xl bg-[#E5484D] px-6 py-3.5 text-[13px] font-normal text-white transition hover:bg-[#D63840]"
              >
                Cancel all upcoming calls
              </button>
            </div>
          )}
        </div>
        {/* Right side */}
        <div className="space-y-4">
          {/* Next call */}
          {nextCall && <NextCallCard booking={nextCall} now={now} />}

          {/* AI brand conversations */}
          <div className="flex items-center gap-3 rounded-xl border border-[#dedede] bg-white px-4 py-3">
            <Sparkles size={16} className="shrink-0 text-[#777]" />

            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium leading-[18px] text-[#191919]">
                Your AI agent spoke with 2 brands — Zomato and Lenskart
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/dashboard/brands")}
              className="flex shrink-0 items-center gap-1 text-[13px] font-semibold text-[#191919] hover:text-[#777]"
            >
              View all <ChevronRight size={13} />
            </button>
          </div>

          {/* Booking link card */}
          <div className="rounded-xl border border-[#dedede] bg-white p-5">
            <h3 className="text-[13px] font-semibold text-[#191919]">
              Your booking link
            </h3>

            <p className="mt-2 text-[11px] leading-[18px] text-[#777]">
              One link for everyone — bio, stories, emails, media kit. Fans and
              brands book from the same hours and tell us who they are when
              booking.
            </p>

            {/* Link */}
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-3 py-2">
              <Link2 size={14} className="shrink-0 text-[#888]" />

              <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-[#333]">
                {`creator.link/${username}`}
              </span>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(bookingUrl);
                }}
                className="rounded-lg border border-[#dedede] bg-white px-4 py-2 text-[11px] font-semibold text-[#333] hover:bg-gray-50"
              >
                Copy
              </button>
            </div>

            {/* Preview booking page */}
            <button
              type="button"
              onClick={() => window.open("/book/aisha", "_blank")}
              className="mt-4 flex items-center gap-2 text-[11px] font-medium text-[#333] hover:text-black"
            >
              <ExternalLink size={12} />
              Preview booking page
            </button>
          </div>
        </div>
      </div>

      {selectedBooking && (
        <BookingDetailsDrawer
          booking={selectedBooking}
          bookings={validBookings}
          onClose={() => setSelectedBooking(null)}
          onAccept={() => {
            updateBooking(selectedBooking.id, { status: "confirmed" });
            setBookings(getBookings());
            setSelectedBooking(null);
          }}
          onDecline={() => {
            setDecliningBooking(selectedBooking);
            setSelectedBooking(null);
          }}
        />
      )}

      {decliningBooking && (
        <DeclineBookingModal
          booking={decliningBooking}
          onClose={() => setDecliningBooking(null)}
          onConfirm={(reason, message, sendLink) => {
            updateBooking(decliningBooking.id, {
              status: "declined",
              declineReason: reason,
              declineMessage: message,
              sendBookingLink: sendLink,
            });

            setBookings(getBookings());

            setToast({
              message: `Request declined · ${decliningBooking.customerName}'s booking updated`,
              booking: decliningBooking,
            });

            setDecliningBooking(null);
          }}
        />
      )}

      {toast && (
        <div className="fixed bottom-7 left-1/2 z-[150] flex -translate-x-1/2 items-center gap-3 rounded-xl bg-[#199B5B] px-5 py-3 text-white shadow-xl">
          <span className="text-sm">✓</span>

          <p className="whitespace-nowrap text-xs font-medium">
            {toast.message}
          </p>

          <button
            type="button"
            onClick={() => {
              updateBooking(toast.booking.id, { status: "pending" });
              setBookings(getBookings());
              setToast(null);
            }}
            className="text-xs font-bold underline underline-offset-2"
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------
   Empty bookings state
---------------------------------- */

function EmptyBookingsState() {
  const navigate = useNavigate();

  const startSetup = () => navigate("/dashboard/availability");

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-[28px] font-bold tracking-tight text-[#191919]">
          Bookings
        </h1>

        <p className="mt-0.5 text-sm text-[#777]">
          Get booked for 1:1 calls by fans and brands.
        </p>
      </header>

      <section className="relative min-h-[400px] overflow-hidden rounded-[24px] bg-[#19181d] px-7 py-10 text-white sm:px-10 sm:py-12 lg:flex lg:items-center">
        <div className="pointer-events-none absolute -right-10 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full border border-white/[0.08]" />

        <div className="pointer-events-none absolute right-[35px] top-1/2 h-[330px] w-[330px] -translate-y-1/2 rounded-full border border-white/[0.08]" />

        <div className="pointer-events-none absolute right-[85px] top-1/2 h-[230px] w-[230px] -translate-y-1/2 rounded-full border border-white/[0.08]" />

        <div className="relative z-10 max-w-[590px]">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#b8b6c0]">
            BOOKINGS · 1:1 CALLS
          </p>

          <h2 className="mt-5 text-[32px] font-semibold leading-[1.2] tracking-tight sm:text-[38px]">
            Get paid for your time,
            <br className="hidden sm:block" /> and let brands come to you
          </h2>

          <p className="mt-5 max-w-[540px] text-[15px] leading-6 text-[#c5c3cb]">
            Fans book paid video or voice calls with you. Brands book calls to
            talk collabs. You set the hours and prices — and approve every
            request.
          </p>

          <button
            onClick={startSetup}
            className="mt-5 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#19181d] hover:bg-gray-100"
          >
            Set up bookings
            <ArrowUpRight size={16} />
          </button>

          <p className="mt-4 text-xs text-[#92909b]">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>

        <div className="relative z-10 mt-12 flex min-h-[180px] flex-1 items-center justify-center lg:mt-0 lg:min-h-[300px]">
          <div className="w-full max-w-[280px]">
            <div className="rotate-[3deg] rounded-2xl bg-white p-4 text-[#202024] shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <div className="grid h-7 w-7 place-items-center rounded-full bg-[#f2f2f4] text-[10px] font-semibold">
                    P
                  </div>

                  <div>
                    <p className="text-[13px] font-semibold">Priya Sharma</p>
                    <p className="mt-0.5 text-[12px] text-[#5F5F69]">
                      Video · 30 min · Thu 4:00 PM
                    </p>
                  </div>
                </div>

                <p className="text-[13px] font-bold">₹1,500</p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-gray-200 py-2 text-center text-xs font-semibold">
                  Decline
                </div>

                <div className="rounded-lg bg-[#19181d] py-2 text-center text-xs font-semibold text-white">
                  Accept
                </div>
              </div>
            </div>

            <div className="ml-auto mt-7 flex w-fit items-center gap-2 rounded-full bg-white px-3 py-2 text-[10px] font-semibold text-[#25252a] shadow-lg">
              <Handshake size={13} />
              Nike wants a collab call
            </div>
          </div>
        </div>
      </section>

      {/* Getting started */}
      <section className="overflow-hidden rounded-[20px] border border-[#dedede] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e5e5] px-7 py-5">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#777]">
            GET STARTED · 2 STEPS + 2 OPTIONAL
          </p>

          <span className="text-xs text-gray-600">0 of 2 done</span>
        </div>

        <div className="grid divide-y divide-[#e5e5e5] md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="p-7">
            <div className="mb-3 grid h-8 w-8 place-items-center rounded-lg bg-[#f4f5f7] text-sm font-semibold">
              1
            </div>

            <h3 className="text-base font-bold">Set your hours & prices</h3>

            <p className="mt-2 text-sm leading-6 text-[#777]">
              Pick when people can book you and what each call costs — all on
              one page.
            </p>

            <button
              onClick={startSetup}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#19181d] px-4 py-2.5 text-xs font-semibold text-white"
            >
              <CalendarDays size={13} />
              Set hours & prices
            </button>
          </div>

          <div className="p-7">
            <div className="mb-3 grid h-8 w-8 place-items-center rounded-lg bg-[#f4f5f7] text-sm font-semibold">
              2
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold">Let AI take brand calls</h3>

              <span className="rounded-full bg-[#f3f3f5] px-2.5 py-1 text-[10px] text-gray-600">
                Optional
              </span>
            </div>

            <p className="mt-2 text-sm leading-6 text-[#777]">
              Your AI agent talks in your voice, finds out budget and timeline,
              and sends you a summary.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ----------------------------------
   Pending booking request card
---------------------------------- */

function BookingRequestCard({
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

/* ----------------------------------
   Upcoming booking row
---------------------------------- */

function UpcomingBooking({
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

/* ----------------------------------
   Join call button
---------------------------------- */

function JoinButton({
  booking,
  live = false,
  now = Date.now(),
}: {
  booking: Booking;
  live?: boolean;
  now?: number;
}) {
  const start = new Date(booking.startAt).getTime();
  const opensAt = start - 10 * 60_000;
  const canJoin = now >= opensAt;

  const handleJoin = () => {
    if (!canJoin) return;

    if (!booking.meetingUrl) {
      window.alert("The meeting link is not available yet.");
      return;
    }

    window.open(booking.meetingUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      type="button"
      disabled={!canJoin && !live}
      onClick={handleJoin}
      className={`rounded-lg px-3 py-2 text-[13px] font-semibold w-full mt-[14px] ${
        live
          ? "bg-[#2E2D34] text-white hover:bg-[#c83e3e]"
          : canJoin
            ? "bg-[#2E2D34] text-white hover:bg-black"
            : "cursor-not-allowed bg-[#2E2D34] text-[#C8C7D0]"
      }`}
    >
      <Video size={12} className="mr-1 inline" />
      {live
        ? "Join now"
        : canJoin
          ? "Join"
          : `Opens at ${formatTime(new Date(opensAt))}`}
    </button>
  );
}

/* ----------------------------------
   Next call panel
---------------------------------- */

function NextCallCard({ booking, now }: { booking: Booking; now: number }) {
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

function BookingDetailsDrawer({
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

function DeclineBookingModal({
  booking,
  onClose,
  onConfirm,
}: {
  booking: Booking;
  onClose: () => void;
  onConfirm: (reason: string, message: string, sendLink: boolean) => void;
}) {
  const [reason, setReason] = useState("I'm not available then");
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);

  const reasons = [
    "I'm not available then",
    "Not something I offer",
    "Fully booked this week",
    "Other",
  ];

  const date = new Date(booking.startAt);

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[560px] overflow-hidden rounded-[20px] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between px-7 pt-7">
          <div>
            <h2 className="text-[20px] font-bold text-[#191919]">
              Decline {booking.customerName.split(" ")[0]}'s request?
            </h2>

            <p className="mt-1 text-[12px] text-[#777]">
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
              {" · "}
              {booking.type} · {booking.duration} min · {money(booking.price)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-[#777] hover:bg-gray-100"
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>

        <div className="space-y-5 px-7 py-5">
          {/* Reasons */}
          <section>
            <p className="mb-3 text-[13px] font-semibold text-[#333]">Reason</p>

            <div className="flex flex-wrap gap-2">
              {reasons.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setReason(item)}
                  className={`rounded-full border px-3 py-2 text-[12px] font-medium transition ${
                    reason === item
                      ? "border-[#19181d] bg-[#19181d] text-white"
                      : "border-[#dedede] bg-white text-[#333] hover:bg-gray-50"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          {/* Message */}
          <section>
            <label className="mb-2 block text-[13px] font-semibold text-[#333]">
              Message for {booking.customerName.split(" ")[0]}{" "}
              <span className="font-normal text-[#5F5F69]">(optional)</span>
            </label>

            <p className="mb-2 text-[11px] text-[#5F5F69]">
              {booking.customerName.split(" ")[0]} will see this. A short note
              on why helps.
            </p>
            <div className="relative">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 300))}
                maxLength={300}
                rows={3}
                placeholder='e.g. "So sorry, I’m travelling that day — would love to chat another time!"'
                className="w-full resize-none rounded-xl border border-[#222] px-3 py-3 pb-8 text-[14px] outline-none placeholder:text-[#aaa] focus:ring-2 focus:ring-black/10"
              />

              <p className="pointer-events-none absolute bottom-3 right-4 text-[10px] text-[#5F5F69]">
                {message.length} / 300
              </p>
            </div>
          </section>

          {/* Send booking link */}
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={sendLink}
              onChange={(e) => setSendLink(e.target.checked)}
              className="mt-0.5 h-[18px] w-[18px] accent-[#19181d]"
            />

            <span>
              <span className="block text-[14px] font-medium">
                Send my booking link so {booking.customerName.split(" ")[0]} can
                pick another time
              </span>
              <span className="mt-1 block text-[12px] text-[#5F5F69]">
                They’ll see your open times for the next 30 days.
              </span>
            </span>
          </label>

          {/* Refund information */}
          <div className="flex items-center gap-2 rounded-xl bg-[#F3F4F7] px-3 py-3">
            <CreditCard size={14} className="shrink-0 text-[#5F5F69]" />

            <span className="text-[12px] text-[#333]">
              {money(booking.price)} will be refunded automatically. The slot
              opens up for others.
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 px-7 pb-7">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-xl border border-[#dedede] px-5 text-[13px] font-semibold text-[#333] hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => onConfirm(reason, message.trim(), sendLink)}
            className="h-11 rounded-xl bg-[#d94b4b] px-5 text-[13px] font-semibold text-white transition hover:bg-[#c83e3e]"
          >
            Decline request
          </button>
        </div>
      </div>
    </div>
  );
}
