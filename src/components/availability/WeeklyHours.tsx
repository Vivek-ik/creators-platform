import { useState } from "react";
import { Check, Plus, ShieldCheck, X } from "lucide-react";
import type { DaySchedule, TimeSlot } from "./types";
import { formatTime, getTimesBetween } from "../../utils/utils";
import TimeDropdown from "./TimePicker";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

type Props = {
  value: Record<string, DaySchedule>;
  onChange: (value: Record<string, DaySchedule>) => void;
};

const makeSlot = (start = "10:00", end = "13:00"): TimeSlot => ({
  id: crypto.randomUUID(),
  start,
  end,
});

export default function WeeklyHours({ value, onChange }: Props) {
  const [editingDay, setEditingDay] = useState<string | null>(null);

  const [draftSlot, setDraftSlot] = useState({
    start: "19:00",
    end: "21:00",
  });
  const [copyDay, setCopyDay] = useState<string | null>(null);

  const updateDay = (day: string, next: DaySchedule) => {
    onChange({ ...value, [day]: next });
  };

  const updateSlot = (
    day: string,
    id: string,
    field: "start" | "end",
    time: string,
  ) => {
    updateDay(day, {
      ...value[day],
      slots: value[day].slots.map((slot) =>
        slot.id === id ? { ...slot, [field]: time } : slot,
      ),
    });
  };

  const addSlot = (day: string) => {
    const slots = value[day].slots;
    const last = slots[slots.length - 1];

    updateDay(day, {
      enabled: true,
      slots: [...slots, makeSlot(last?.end || "10:00", "18:00")],
    });
  };

  const removeSlot = (day: string, id: string) => {
    const slots = value[day].slots.filter((slot) => slot.id !== id);
    updateDay(day, { ...value[day], slots });
  };

  const toggleDay = (day: string, enabled: boolean) => {
    updateDay(day, {
      enabled,
      slots: enabled
        ? value[day].slots.length
          ? value[day].slots
          : [makeSlot()]
        : value[day].slots,
    });
  };

  const copyHours = (source: string, targets: string[]) => {
    const sourceSlots = value[source].slots;
    const next = { ...value };

    targets.forEach((day) => {
      next[day] = {
        enabled: sourceSlots.length > 0,
        slots: sourceSlots.map((slot) => ({
          ...slot,
          id: crypto.randomUUID(),
        })),
      };
    });

    onChange(next);
    setCopyDay(null);
  };

  const startInlineEdit = (day: string) => {
    setEditingDay(day);
    setDraftSlot({
      start: "19:00",
      end: "21:00",
    });
  };

  const cancelInlineEdit = () => {
    setEditingDay(null);
  };
  const confirmInlineEdit = (day: string) => {
    const toMinutes = (time: string) => {
      const [hours, minutes] = time.split(":").map(Number);
      return hours * 60 + minutes;
    };

    const start = toMinutes(draftSlot.start);
    const end = toMinutes(draftSlot.end);

    if (start >= end) return;

    const existingSlots = value[day].slots;

    const overlaps = existingSlots.some((slot) => {
      const existingStart = toMinutes(slot.start);
      const existingEnd = toMinutes(slot.end);

      return start < existingEnd && end > existingStart;
    });

    if (overlaps) return;

    const updatedSlots = [
      ...existingSlots,
      {
        id: crypto.randomUUID(),
        start: draftSlot.start,
        end: draftSlot.end,
      },
    ].sort((a, b) => a.start.localeCompare(b.start));

    onChange({
      ...value,
      [day]: {
        ...value[day],
        enabled: true,
        slots: updatedSlots,
      },
    });

    setEditingDay(null);
  };

  return (
    <section className="rounded-2xl border border-[#dedede] bg-white px-6 py-6">
      <h2 className="text-[15px] font-bold text-[#202024]">Weekly hours</h2>

      <p className="mt-1 max-w-[650px] text-xs leading-[18px] text-[#777]">
        Set when you're free. Fans and brands book from these hours — you
        approve every request. Brand calls follow your AI agent's hours while
        it's on.
      </p>

      <div className="mt-5">
        {days.map((day) => {
          const schedule = value[day];
          const inUseTimes = schedule.slots.flatMap((slot) =>
            getTimesBetween(slot.start, slot.end),
          );
          return (
            <div
              key={day}
              className="relative grid min-h-[57px] grid-cols-[140px_minmax(0,1fr)_35px] items-start gap-3 border-b border-[#dedede] py-3 last:border-b-0"
            >
              {/* Day checkbox and label */}
              <label className="flex cursor-pointer items-center gap-4 pt-2">
                <input
                  type="checkbox"
                  checked={schedule.enabled}
                  onChange={(e) => toggleDay(day, e.target.checked)}
                  className="h-5 w-5 shrink-0 cursor-pointer appearance-none rounded-[6px] border border-[#d5d5d5] bg-white checked:border-[#19181d] checked:bg-[#19181d]"
                  style={{
                    backgroundImage: schedule.enabled
                      ? "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='m3 8 3 3 7-7' fill='none' stroke='white' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")"
                      : "none",
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "center",
                  }}
                />

                <span
                  className={`whitespace-nowrap text-sm font-semibold ${
                    schedule.enabled ? "text-[#202024]" : "text-[#5F5F69]"
                  }`}
                >
                  {day}
                </span>
              </label>

              {/* Time slots */}
              <div className="min-w-0">
                {schedule.enabled ? (
                  <div className="flex flex-col items-start gap-2">
                    {/* Existing time slots */}
                    <div className="flex flex-wrap items-center gap-2">
                      {schedule.slots.map((slot) => {
                        // Get occupied times from other slots, not this slot.
                        const slotInUseTimes = schedule.slots
                          .filter((item) => item.id !== slot.id)
                          .flatMap((item) =>
                            getTimesBetween(item.start, item.end),
                          );

                        return (
                          <div
                            key={slot.id}
                            className="flex h-[34px] w-[150px] shrink-0 items-center gap-1 rounded-[9px] border border-[#d7d7d7] bg-white px-2"
                          >
                            <div className="min-w-0 flex-1">
                              <TimeDropdown
                                value={slot.start}
                                onChange={(time) =>
                                  updateSlot(day, slot.id, "start", time)
                                }
                                inUseTimes={slotInUseTimes}
                              />
                            </div>

                            <span className="shrink-0 text-[10px] text-[#777]">
                              –
                            </span>

                            <div className="min-w-0 flex-1">
                              <TimeDropdown
                                value={slot.end}
                                onChange={(time) =>
                                  updateSlot(day, slot.id, "end", time)
                                }
                                inUseTimes={slotInUseTimes}
                              />
                            </div>
                          </div>
                        );
                      })}

                      {editingDay !== day && (
                        <button
                          type="button"
                          onClick={() => startInlineEdit(day)}
                          disabled={editingDay !== null}
                          className="grid h-[31px] w-[31px] shrink-0 place-items-center rounded-lg border border-[#dedede] bg-white hover:bg-gray-50 disabled:opacity-40"
                        >
                          <Plus size={15} />
                        </button>
                      )}
                    </div>

                    {/* Inline editing row */}
                    {editingDay === day && (
                      <div className="flex h-[42px] w-fit items-center gap-1 rounded-[9px] bg-[#f1f0ee] px-1.5">
                        <div className="w-[92px]">
                          <TimeDropdown
                            value={draftSlot.start}
                            onChange={(time) =>
                              setDraftSlot((prev) => ({
                                ...prev,
                                start: time,
                              }))
                            }
                            inUseTimes={inUseTimes}
                            editable
                          />
                        </div>

                        <span className="text-[11px] text-[#777]">–</span>

                        <div className="w-[92px]">
                          <TimeDropdown
                            value={draftSlot.end}
                            onChange={(time) =>
                              setDraftSlot((prev) => ({
                                ...prev,
                                end: time,
                              }))
                            }
                            inUseTimes={inUseTimes}
                            editable
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => confirmInlineEdit(day)}
                          className="grid h-[29px] w-[29px] shrink-0 place-items-center rounded-[9px] bg-[#19181d] text-white"
                        >
                          <Check size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={cancelInlineEdit}
                          className="grid h-[29px] w-[29px] shrink-0 place-items-center rounded-[9px] border border-[#dedede] bg-white text-[#888]"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-xs text-[#5F5F69]">Unavailable</span>
                )}
              </div>

              {/* Copy hours */}
              <div className="relative flex justify-end">
                <button
                  type="button"
                  onClick={() => setCopyDay(copyDay === day ? null : day)}
                  disabled={!schedule.enabled}
                  className="text-[11px] font-medium text-[#888] transition hover:text-[#19181d] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Copy
                </button>

                {copyDay === day && (
                  <CopyHoursPopover
                    sourceDay={day}
                    days={days}
                    schedules={value}
                    onCancel={() => setCopyDay(null)}
                    onCopy={(targets) => copyHours(day, targets)}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Information note */}
      <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#f4f5f7] px-4 py-3">
        <ShieldCheck
          size={15}
          className="mt-0.5 shrink-0 text-[#444]"
          strokeWidth={1.6}
        />

        <p className="text-[11px] leading-[18px] text-[#555]">
          Changes to your hours only apply to new bookings — calls already
          booked won't change. Every request needs your approval, and unanswered
          requests expire after 48h or 2h before the call.
        </p>
      </div>
    </section>
  );
}

function CopyHoursPopover({
  sourceDay,
  days,
  schedules,
  onCancel,
  onCopy,
}: {
  sourceDay: string;
  days: string[];
  schedules: Record<string, DaySchedule>;
  onCancel: () => void;
  onCopy: (targets: string[]) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);

  const sourceSlots = schedules[sourceDay].slots;
  const alreadySame = (day: string) =>
    JSON.stringify(
      schedules[day].slots.map(({ start, end }) => ({ start, end })),
    ) === JSON.stringify(sourceSlots.map(({ start, end }) => ({ start, end })));

  const targets = days.filter((day) => day !== sourceDay);
  const toggle = (day: string) =>
    setSelected((current) =>
      current.includes(day)
        ? current.filter((item) => item !== day)
        : [...current, day],
    );

  return (
    <div className="absolute right-0 top-8 z-30 w-[280px] rounded-xl border border-gray-200 bg-white p-4 shadow-xl">
      <h3 className="text-sm font-bold">Copy {sourceDay}'s hours to</h3>
      <p className="mt-2 text-xs text-gray-500">
        {sourceSlots.map((s) => `${s.start} – ${s.end}`).join(", ")}
      </p>

      <div className="mt-3 max-h-56 space-y-1 overflow-y-auto">
        {targets.map((day) => {
          const same = alreadySame(day);
          return (
            <label
              key={day}
              className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-2 text-xs hover:bg-gray-50"
            >
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selected.includes(day)}
                  onChange={() => toggle(day)}
                  className="h-4 w-4 accent-[#19181d]"
                />
                {day}
              </span>
              <span className="text-[10px] text-gray-400">
                {same
                  ? "Same hours"
                  : schedules[day].enabled
                    ? "Replace hours"
                    : "Turns it on"}
              </span>
            </label>
          );
        })}
      </div>

      <p className="mt-2 text-[10px] text-gray-400">
        Replaces the hours on the days you pick.
      </p>

      <div className="mt-4 flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="rounded-lg border px-3 py-2 text-xs"
        >
          Cancel
        </button>
        <button
          disabled={!selected.length}
          onClick={() => onCopy(selected)}
          className="rounded-lg bg-[#19181d] px-3 py-2 text-xs font-semibold text-white disabled:opacity-40"
        >
          Copy to {selected.length || "selected"} day
          {selected.length === 1 ? "" : "s"}
        </button>
      </div>
    </div>
  );
}
