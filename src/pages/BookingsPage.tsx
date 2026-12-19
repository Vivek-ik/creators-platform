import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Radio,
  TrendingUp,
  Sparkles,
  ChevronRight,
  ExternalLink,
  Link2,
} from "lucide-react";
import {
  getBookings,
  updateBooking,
  type Booking,
} from "../utils/BookingsUtils";
import { useAppSelector } from "../app/hooks";
import { getValidDate } from "../utils/bookingHelpers";
import { EmptyBookingsState } from "../components/booking/EmptyBookingsState";
import { BookingRequestCard } from "../components/booking/BookingRequestCard";
import { UpcomingBooking } from "../components/booking/UpcomingBooking";
import { NextCallCard } from "../components/booking/NextCallCard";
import { BookingDetailsDrawer } from "../components/booking/BookingDetailsDrawer";
import { DeclineBookingModal } from "../components/booking/DeclineBookingModal";

interface ToastState {
  message: string;
  booking: Booking;
}

interface BookingStat {
  label: string;
  value: number;
}

type BookingTab = "Fans" | "Brands";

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
