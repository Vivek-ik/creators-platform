import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  IndianRupee,
  Users,
  Plus,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../app/hooks";
import { Badge, Button } from "../components/ui";
import { useState } from "react";
import { CreateBookingModal } from "../components/bookingModals";

const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export function DashboardPage() {
  const items = useAppSelector((s) => s.bookings.items);
  const [create, setCreate] = useState(false);
  const today = "2026-12-16";
  const todayItems = items.filter(
    (b) => b.date === today && b.status !== "Cancelled",
  );
  const upcoming = items
    .filter((b) => b.status === "Confirmed" || b.status === "Pending")
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(0, 5);
  const stats = [
    {
      label: "Total bookings",
      value: items.length,
      change: "+12.8%",
      icon: CalendarDays,
    },
    {
      label: "Upcoming sessions",
      value: items.filter(
        (b) => b.status === "Confirmed" || b.status === "Pending",
      ).length,
      change: "This month",
      icon: Clock3,
    },
    {
      label: "Total customers",
      value: new Set(items.map((b) => b.email)).size,
      change: "+8.2%",
      icon: Users,
    },
    {
      label: "Revenue booked",
      value: money(
        items
          .filter((b) => b.status !== "Cancelled")
          .reduce((s, b) => s + b.amount, 0),
      ),
      change: "+18.4%",
      icon: IndianRupee,
    },
  ];
  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-muted">Wednesday, December 16, 2026</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Good morning, Aanya <span>✦</span>
          </h1>
          <p className="mt-1 text-sm text-muted">
            Here's what's happening with your bookings today.
          </p>
        </div>
        <Button onClick={() => setCreate(true)}>
          <Plus size={16} /> Create booking
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-line bg-white p-5 shadow-soft"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted">{s.label}</span>
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gray-50 text-gray-600">
                <s.icon size={16} />
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold tracking-tight">{s.value}</p>
            <p className="mt-1 text-xs text-emerald-700">{s.change}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="overflow-hidden rounded-xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="font-semibold">Today's schedule</h2>
              <p className="mt-0.5 text-xs text-muted">
                {todayItems.length} sessions scheduled
              </p>
            </div>
            <Link
              to="/bookings"
              className="flex items-center gap-1 text-xs font-semibold text-brand"
            >
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {todayItems.length ? (
            <div className="divide-y divide-line">
              {todayItems.map((b) => (
                <div key={b.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="w-16 shrink-0">
                    <p className="text-sm font-semibold">{b.time}</p>
                    <p className="text-[11px] text-muted">{b.duration} min</p>
                  </div>
                  <div className="h-10 w-1 rounded-full bg-brand/70" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {b.customer}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {b.service}
                    </p>
                  </div>
                  <Badge status={b.status} />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-10 text-center text-sm text-muted">
              No sessions scheduled for today.
            </div>
          )}
        </section>
        <section className="rounded-xl border border-line bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Booking page</h2>
              <p className="mt-1 text-xs text-muted">
                Your public booking link is live
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              Published
            </span>
          </div>
          <div className="mt-5 rounded-lg border border-line bg-gray-50 p-4">
            <p className="text-xs text-muted">Your booking URL</p>
            <p className="mt-1 break-all text-sm font-semibold">
              creators.app/book/aanya
            </p>
            <div className="mt-4 flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() =>
                  navigator.clipboard?.writeText(
                    `${window.location.origin}/book/aanya`,
                  )
                }
              >
                Copy link
              </Button>
              <Link
                to="/book/aanya"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-white"
              >
                Preview <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between text-sm">
            <span className="text-muted">Active services</span>
            <b>3 services</b>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-muted">Weekly availability</span>
            <b>Mon – Fri</b>
          </div>
          <Link
            to="/availability"
            className="mt-5 block border-t border-line pt-4 text-xs font-semibold text-brand"
          >
            Manage availability <ArrowUpRight className="inline" size={13} />
          </Link>
        </section>
      </div>
      <section className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="font-semibold">Upcoming bookings</h2>
            <p className="mt-0.5 text-xs text-muted">
              Your next customer sessions
            </p>
          </div>
          <Link to="/bookings" className="text-xs font-semibold text-brand">
            See all bookings
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-gray-50/70 text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Service</th>
                <th className="px-5 py-3 font-semibold">Date & time</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {upcoming.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3.5 font-medium">{b.customer}</td>
                  <td className="px-5 py-3.5 text-muted">{b.service}</td>
                  <td className="px-5 py-3.5">
                    {b.date} · {b.time}
                  </td>
                  <td className="px-5 py-3.5">{money(b.amount)}</td>
                  <td className="px-5 py-3.5">
                    <Badge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {create && <CreateBookingModal onClose={() => setCreate(false)} />}
    </div>
  );
}
