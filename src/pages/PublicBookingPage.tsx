import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Globe2,
  Sparkles,
} from "lucide-react";
import { Button } from "../components/ui";
import { useAppDispatch } from "../app/hooks";
import { addBooking } from "../features/bookings/bookingsSlice";
import { initialServices } from "../data/services";
import { type Booking, saveBooking } from "../utils/BookingsUtils";

export function PublicBookingPage() {
  const { username } = useParams();
  const dispatch = useAppDispatch();
  const [service, setService] = useState("");
  const [date, setDate] = useState("2026-12-18");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const selected = initialServices.find((s) => s.id === service);
  const slots = useMemo(
    () => ["09:00", "10:00", "11:30", "13:00", "14:30", "16:00"],
    [],
  );
  const finish = () => {
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter your name and a valid email address.");
      return;
    }

    if (!selected || !time || !date) {
      setError("Please choose a service, date and time.");
      return;
    }

    // Determine booking type from the selected service.
    const serviceName = selected.name.toLowerCase();

    const bookingType: Booking["type"] =
      serviceName.includes("voice") || serviceName.includes("audio")
        ? "Voice"
        : serviceName.includes("live")
          ? "Live stream"
          : "Video";

    const booking: Booking = {
      id: crypto.randomUUID(),
      customerName: name.trim(),
      username: username || "creator",
      email: email.trim(),
      type: bookingType,
      duration: selected.duration,
      price: selected.price,
      startAt: new Date(`${date}T${time}:00+05:30`).toISOString(),
      status: "pending",
      service: selected.name,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    // Save to localStorage for the Bookings dashboard.
    saveBooking(booking);

    // Keep the existing Redux update if other parts of your app use it.
    dispatch(
      addBooking({
        customer: name,
        email,
        service: selected.name,
        date,
        time,
        duration: selected.duration,
        amount: selected.price,
        status: "Pending",
        notes,
        createdAt: new Date().toISOString(),
      }),
    );

    setError("");
    setDone(true);
  };

  if (done)
    return (
      <div className="grid min-h-screen place-items-center bg-[#fafafa] p-5">
        <div className="w-full max-w-md rounded-2xl border border-line bg-white p-9 text-center shadow-panel">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={28} />
          </div>
          <h1 className="mt-5 text-2xl font-bold">Request received!</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Your booking request has been sent. You'll receive a confirmation
            once the creator approves your session.
          </p>
          <div className="mt-6 rounded-xl bg-gray-50 p-4 text-left text-sm">
            <p className="font-semibold">{selected?.name}</p>
            <p className="mt-1 text-muted">
              {date} · {time}
            </p>
            <p className="mt-1 text-muted">For {name}</p>
          </div>
          <a
            href="/"
            className="mt-6 inline-block text-sm font-semibold text-brand"
          >
            Back to Creators.app
          </a>
        </div>
      </div>
    );
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <header className="flex h-16 items-center justify-between border-b border-line bg-white px-5 md:px-12">
        <a href="/" className="flex items-center gap-2 font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-white">
            <Sparkles size={16} />
          </span>
          Creators.app
        </a>
        <span className="text-xs text-muted">Secure booking</span>
      </header>
      <main className="mx-auto grid max-w-5xl gap-8 px-5 py-10 lg:grid-cols-[.85fr_1.15fr] lg:py-16">
        <aside>
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#eee9ff] text-brand">
            <Sparkles size={25} />
          </div>
          <p className="mt-7 text-xs font-bold uppercase tracking-[.14em] text-brand">
            Creator session
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Book a session with Aanya
          </h1>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted">
            Choose a service and a time that works for you. Aanya will be in
            touch to confirm your booking.
          </p>
          <div className="mt-8 space-y-3 text-sm text-gray-600">
            <p className="flex items-center gap-2">
              <Clock3 size={16} /> Online sessions
            </p>
            <p className="flex items-center gap-2">
              <Globe2 size={16} /> Times shown in your local time zone
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays size={16} /> Flexible scheduling
            </p>
          </div>
          <div className="mt-9 border-t border-line pt-5 text-xs text-muted">
            Booking as @{username || "creator"}
          </div>
        </aside>
        <section className="rounded-2xl border border-line bg-white p-6 shadow-panel sm:p-8">
          <div className="mb-7 flex items-center gap-2">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className={`h-1.5 flex-1 rounded-full ${step >= n ? "bg-brand" : "bg-gray-100"}`}
              />
            ))}
          </div>
          {step === 1 && (
            <>
              <h2 className="text-xl font-bold">Choose a service</h2>
              <p className="mt-1 text-sm text-muted">
                Select the session you'd like to book.
              </p>
              <div className="mt-6 space-y-3">
                {initialServices
                  .filter((s) => s.active)
                  .map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setService(s.id)}
                      className={`w-full rounded-xl border p-4 text-left transition ${service === s.id ? "border-brand bg-[#f8f6ff] ring-2 ring-brand/10" : "border-line hover:border-gray-300"}`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-semibold">{s.name}</p>
                          <p className="mt-1 text-xs leading-5 text-muted">
                            {s.description}
                          </p>
                        </div>
                        <span className="ml-3 whitespace-nowrap text-sm font-bold">
                          ₹{s.price.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                        <Clock3 size={13} />
                        {s.duration} minutes
                      </p>
                    </button>
                  ))}
              </div>
              <Button
                className="mt-6 w-full"
                disabled={!service}
                onClick={() => setStep(2)}
              >
                Continue <ArrowRight size={15} />
              </Button>
            </>
          )}
          {step === 2 && (
            <>
              <button
                onClick={() => setStep(1)}
                className="mb-4 flex items-center gap-1 text-xs font-semibold text-muted"
              >
                <ArrowLeft size={14} /> Back to services
              </button>
              <h2 className="text-xl font-bold">Pick a date & time</h2>
              <p className="mt-1 text-sm text-muted">{selected?.name}</p>
              <label className="mt-6 block text-xs font-semibold text-gray-600">
                Choose a date
                <input
                  type="date"
                  min="2026-12-16"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setTime("");
                  }}
                  className="mt-2 h-11 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-brand"
                />
              </label>
              <p className="mb-3 mt-6 text-xs font-semibold text-gray-600">
                Available times
              </p>
              <div className="grid grid-cols-3 gap-2">
                {slots.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTime(t)}
                    className={`rounded-lg border py-3 text-sm font-medium ${time === t ? "border-brand bg-[#f5f2ff] text-brand" : "border-line hover:border-gray-400"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <Button
                className="mt-6 w-full"
                disabled={!time}
                onClick={() => setStep(3)}
              >
                Continue <ArrowRight size={15} />
              </Button>
            </>
          )}
          {step === 3 && (
            <>
              <button
                onClick={() => setStep(2)}
                className="mb-4 flex items-center gap-1 text-xs font-semibold text-muted"
              >
                <ArrowLeft size={14} /> Back to date & time
              </button>
              <h2 className="text-xl font-bold">Your details</h2>
              <p className="mt-1 text-sm text-muted">
                Where should we send your booking update?
              </p>
              <div className="mt-6 space-y-4">
                <label className="block text-xs font-semibold text-gray-600">
                  Full name
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 h-11 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-brand"
                  />
                </label>
                <label className="block text-xs font-semibold text-gray-600">
                  Email address
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="mt-1.5 h-11 w-full rounded-lg border border-line px-3 text-sm outline-none focus:border-brand"
                  />
                </label>
                <label className="block text-xs font-semibold text-gray-600">
                  Anything you'd like Aanya to know?{" "}
                  <span className="font-normal text-muted">(optional)</span>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="mt-1.5 w-full rounded-lg border border-line p-3 text-sm outline-none focus:border-brand"
                    placeholder="Share a little context..."
                  />
                </label>
              </div>
              <div className="mt-5 rounded-xl bg-gray-50 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Session</span>
                  <b>{selected?.name}</b>
                </div>
                <div className="mt-2 flex justify-between">
                  <span className="text-muted">Date & time</span>
                  <b>
                    {date} · {time}
                  </b>
                </div>
                <div className="mt-2 flex justify-between">
                  <span className="text-muted">Total</span>
                  <b>₹{selected?.price.toLocaleString("en-IN")}</b>
                </div>
              </div>
              {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
              <Button className="mt-5 w-full" onClick={finish}>
                Request booking
              </Button>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
