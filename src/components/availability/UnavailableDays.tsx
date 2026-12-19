import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
  AlertTriangle,
} from "lucide-react";
import type { UnavailablePeriod } from "./types";

type Props = {
  periods: UnavailablePeriod[];
  onChange: (periods: UnavailablePeriod[]) => void;
};

const toDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const fromDateString = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const formatDate = (value: string, options?: Intl.DateTimeFormatOptions) =>
  fromDateString(value).toLocaleDateString(
    "en-US",
    options ?? {
      month: "short",
      day: "numeric",
    },
  );

const isBetween = (date: string, start: string, end: string) =>
  date >= start && date <= end;

export default function UnavailableDays({ periods, onChange }: Props) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [open, setOpen] = useState(false);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [note, setNote] = useState("");
  const [viewDate, setViewDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const monthLabel = viewDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const mondayOffset = (firstDay + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return [
      ...Array(mondayOffset).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
  }, [year, month]);

  const isUnavailable = (date: string) =>
    periods.some((period) => isBetween(date, period.start, period.end));

  const selectDate = (date: string) => {
    if (date < toDateString(today) || isUnavailable(date)) return;

    if (!start || end) {
      setStart(date);
      setEnd("");
      return;
    }

    if (date < start) {
      setStart(date);
      return;
    }

    setEnd(date);
  };

  const selectedStart = start && end ? start : start;
  const selectedEnd = end || start;

  const selectedDays =
    start && end
      ? Math.round(
          (fromDateString(end).getTime() - fromDateString(start).getTime()) /
            86400000,
        ) + 1
      : start
        ? 1
        : 0;

  const addPeriod = () => {
    if (!start || !end || end < start) return;

    onChange([
      ...periods,
      {
        id: crypto.randomUUID(),
        start,
        end,
        note: note.trim(),
      },
    ]);

    setStart("");
    setEnd("");
    setNote("");
    setOpen(false);
  };

  const openModal = () => {
    setStart("");
    setEnd("");
    setNote("");
    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    setStart("");
    setEnd("");
    setNote("");
  };

  return (
    <>
      <section className="rounded-2xl border border-[#dedede] bg-white p-5">
        <h2 className="text-sm font-bold">Unavailable days</h2>

        <p className="mt-3 text-xs leading-5 text-gray-500">
          No one can book you on these days. If your AI agent is on, it still
          takes brand calls.
        </p>

        <div className="mt-3 space-y-2">
          {periods.map((period) => (
            <div
              key={period.id}
              className="flex items-center justify-between rounded-xl bg-[#f4f5f7] p-3"
            >
              <div className="flex items-center gap-3">
                <div className="text-center">
                  <p className="text-[10px] font-semibold uppercase text-gray-500">
                    {formatDate(period.start, { month: "short" })}
                  </p>
                  <p className="text-sm font-bold">
                    {formatDate(period.start, { day: "numeric" })}
                    {period.start !== period.end &&
                      `–${formatDate(period.end, { day: "numeric" })}`}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold">
                    {period.note || "Unavailable"}
                  </p>
                  <p className="text-[10px] text-gray-500">
                    Unavailable all day
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onChange(periods.filter((item) => item.id !== period.id))
                }
                aria-label="Remove unavailable dates"
                className="text-gray-400 hover:text-red-600"
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={openModal}
          className="mt-3 w-full rounded-xl border border-[#dedede] py-2 text-xs font-semibold hover:bg-gray-50"
        >
          Add unavailable days
        </button>
      </section>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="w-full max-w-[560px] rounded-[20px] bg-white px-7 py-7 shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[20px] font-bold tracking-[-0.4px] text-[#19181d]">
                  Add unavailable days
                </h2>
                <p className="mt-1 text-[12px] text-[#777]">
                  Pick the days you're not available. No one can book you on
                  these days.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="mt-0.5 text-[#777] transition hover:text-black"
              >
                <X size={19} strokeWidth={1.5} />
              </button>
            </div>

            {/* Calendar */}
            <div className="mt-5 rounded-[13px] border border-[#e3e3e3] px-4 pb-3 pt-3">
              <div className="flex h-7 items-center justify-between">
                <button
                  type="button"
                  onClick={() => setViewDate(new Date(year, month - 1, 1))}
                  className="grid h-7 w-7 place-items-center rounded-md text-[#888] hover:bg-gray-100"
                  aria-label="Previous month"
                >
                  <ChevronLeft size={17} />
                </button>

                <h3 className="text-[14px] font-bold text-[#19181d]">
                  {monthLabel}
                </h3>

                <button
                  type="button"
                  onClick={() => setViewDate(new Date(year, month + 1, 1))}
                  className="grid h-7 w-7 place-items-center rounded-md text-[#888] hover:bg-gray-100"
                  aria-label="Next month"
                >
                  <ChevronRight size={17} />
                </button>
              </div>

              <div className="mt-2 grid grid-cols-7">
                {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
                  <div
                    key={day}
                    className="grid h-7 place-items-center text-[10px] font-medium text-[#888]"
                  >
                    {day}
                  </div>
                ))}

                {calendarDays.map((day, index) => {
                  if (day === null) {
                    return <div key={`empty-${index}`} className="h-[38px]" />;
                  }

                  const date = toDateString(new Date(year, month, day));
                  const past = date < toDateString(today);
                  const unavailable = isUnavailable(date);
                  const disabled = past || unavailable;

                  const isStart = date === selectedStart;
                  const isEnd = date === selectedEnd && !!end;
                  const inRange =
                    !!start && !!end && date >= start && date <= end;

                  return (
                    <button
                      key={date}
                      type="button"
                      disabled={disabled}
                      onClick={() => selectDate(date)}
                      className={`relative flex h-[38px] items-center justify-center text-[12px] transition
                        ${disabled ? "cursor-not-allowed text-[#c9c9c9]" : "text-[#19181d] hover:bg-[#f1f0ee]"}
                        ${inRange && !isStart && !isEnd ? "bg-[#e8e7eb]" : ""}
                      ${isStart && !end ? "rounded-lg bg-[#19181d] font-semibold !text-white" : ""}
                      ${isStart && end ? "rounded-l-[10px] bg-[#19181d] font-semibold !text-white" : ""}
                      ${isEnd ? "rounded-r-[10px] bg-[#19181d] font-semibold !text-white" : ""}
                      `}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              {periods.length > 0 && (
                <p className="mt-2 text-[10px] text-[#5F5F69]">
                  {periods
                    .map(
                      (period) =>
                        `${formatDate(period.start)}${period.start !== period.end ? `–${formatDate(period.end)}` : ""} is already unavailable${period.note ? ` (${period.note})` : ""}`,
                    )
                    .join(". ")}
                </p>
              )}
            </div>

            {/* Selected date summary */}
            {start && (
              <div className="mt-4 flex min-h-[37px] items-center gap-2 rounded-[9px] bg-[#f1f0ee] px-3 py-2 text-[12px] font-semibold text-[#29282d]">
                <CalendarDays size={13} className="shrink-0" />
                <span>
                  {end
                    ? `${formatDate(start, { weekday: "short", month: "short", day: "numeric" })} – ${formatDate(end, { weekday: "short", month: "short", day: "numeric" })} · ${selectedDays} days unavailable`
                    : `${formatDate(start, { weekday: "short", month: "short", day: "numeric" })} · Select an end date`}
                </span>
              </div>
            )}

            {/* Note */}
            <label className="mt-5 block text-[12px] font-semibold text-[#29282d]">
              Note for yourself (optional)
              <input
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="e.g. Goa shoot"
                className="mt-2 h-10 w-full rounded-[10px] border border-[#dedede] px-3 text-[12px] font-normal outline-none transition placeholder:text-[#5F5F69] focus:border-[#999]"
              />
            </label>

            {/* Warning */}
            <div className="mt-4 flex gap-3 rounded-[12px] bg-[#fff5e7] px-4 py-3 text-[12px] leading-[18px] text-[#9a6415]">
              <AlertTriangle
                size={15}
                className="mt-0.5 shrink-0"
                strokeWidth={1.8}
              />
              <div>
                <p className="font-bold">
                  Existing confirmed calls will remain booked
                </p>
                <p className="mt-1">
                  These calls stay booked. If you can't make one, cancel it from
                  Upcoming — they'll get your booking link to pick another time.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="h-[42px] rounded-[11px] border border-[#dedede] px-5 text-[12px] font-semibold text-[#29282d] transition hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={!start || !end || end < start}
                onClick={addPeriod}
                className="h-[42px] rounded-[11px] bg-[#19181d] px-5 text-[12px] font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add unavailable days
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
