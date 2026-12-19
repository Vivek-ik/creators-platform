import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Globe2, Check, ExternalLink, Copy } from "lucide-react";
import WeeklyHours from "../components/availability/WeeklyHours";
import UnavailableDays from "../components/availability/UnavailableDays";
import BookingSettings from "../components/availability/BookingSettings";
import type {
  AvailabilitySettings,
  DaySchedule,
} from "../components/availability/types";

const STORAGE_KEY = "creator_availability";

const createDefaults = (): AvailabilitySettings => {
  const defaultHours = {
    Monday: [
      ["10:00", "13:00"],
      ["15:00", "18:00"],
    ],
    Tuesday: [
      ["10:00", "13:00"],
      ["14:00", "18:00"],
    ],
    Wednesday: [["10:00", "18:00"]],
    Thursday: [
      ["11:00", "13:00"],
      ["14:00", "18:00"],
    ],
    Friday: [["10:00", "16:00"]],
    Saturday: [["11:00", "14:00"]],
    Sunday: [],
  };

  const days: Record<string, DaySchedule> = {};

  Object.entries(defaultHours).forEach(([day, hours]) => {
    days[day] = {
      enabled: hours.length > 0,
      slots: hours.map(([start, end], index) => ({
        id: `${day}-${index + 1}`,
        start,
        end,
      })),
    };
  });

  return {
    zone: "Asia/Kolkata",
    days,
    unavailable: [
      {
        end: "2027-10-15",
        id: "cfc8b9de-da50-4577-bb38-0a993ea89a45",
        note: "Travelling",
        start: "2027-10-18",
      },
    ],
    breakTime: "15 min",
    notice: "24 hours",
    bookingWindow: "30 days ahead",
  };
};

const loadSettings = (): AvailabilitySettings => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    return saved ? JSON.parse(saved) : createDefaults();
  } catch {
    return createDefaults();
  }
};

export function AvailabilityPage() {
  const navigate = useNavigate();

  const [settings, setSettings] = useState<AvailabilitySettings>(loadSettings);
  console.log("settings", settings);

  const [savedSettings, setSavedSettings] =
    useState<AvailabilitySettings>(loadSettings);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(false);
  const [leaveModal, setLeaveModal] = useState(false);
  const [copyDone, setCopyDone] = useState(false);

  const dirty = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(savedSettings),
    [settings, savedSettings],
  );

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  const save = () => {
    setSaving(true);
    setToast(false);

    window.setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSavedSettings(settings);
      setSaving(false);
      setToast(true);

      // Mark the creator's first-time bookings setup as completed.
      localStorage.setItem("creators_bookings_setup_completed", "true");

      window.setTimeout(() => setToast(false), 3500);
    }, 800);
  };

  const goBack = () => {
    if (dirty) {
      setLeaveModal(true);
    } else {
      navigate("/dashboard/bookings");
    }
  };

  const discardAndLeave = () => {
    setSettings(savedSettings);
    setLeaveModal(false);
    navigate("/dashboard/bookings");
  };

  const saveAndLeave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    localStorage.setItem("creators_bookings_setup_completed", "true");
    setSavedSettings(settings);
    setLeaveModal(false);
    navigate("/dashboard/bookings");
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText("https://creator.link/aisha");
    setCopyDone(true);
    window.setTimeout(() => setCopyDone(false), 1800);
  };

  return (
    <div className="relative min-h-[calc(100vh-40px)] space-y-5 pb-24">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div>
          <button
            onClick={goBack}
            className="mb-6 flex items-center gap-2 text-xs text-gray-500 hover:text-black"
          >
            <ArrowLeft size={14} />
            Bookings
          </button>

          <h1 className="text-[24px] font-semibold tracking-tight">
            Availability
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Set when people can book you, and what your calls cost.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-10 items-center gap-2 rounded-xl border border-[#dedede] bg-white px-3">
            <Globe2 size={14} className="shrink-0 text-[#555]" />

            <select
              value={settings.zone}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, zone: e.target.value }))
              }
              className="h-full min-w-0 cursor-pointer border-0 bg-transparent pr-2 text-xs text-[#292929] outline-none focus:ring-0"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="America/Los_Angeles">
                America/Los_Angeles (PST)
              </option>
            </select>
          </div>
          <button
            onClick={save}
            disabled={saving || !dirty}
            className="h-10 rounded-xl bg-[#19181d] px-5 text-xs font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-[#e9e9e7] disabled:text-gray-400"
          >
            {saving ? "Saving..." : "Save availability"}
          </button>
        </div>
      </header>

      {/* Main columns */}
      <div className="grid items-start gap-6 xl:grid-cols-[1.75fr_0.9fr]">
        <WeeklyHours
          value={settings.days}
          onChange={(days) => setSettings((prev) => ({ ...prev, days }))}
        />

        <div className="space-y-4">
          <UnavailableDays
            periods={settings.unavailable}
            onChange={(unavailable) =>
              setSettings((prev) => ({ ...prev, unavailable }))
            }
          />

          <BookingSettings
            zone={settings.zone}
            setZone={(zone) => setSettings((prev) => ({ ...prev, zone }))}
            breakTime={settings.breakTime}
            setBreakTime={(breakTime) =>
              setSettings((prev) => ({ ...prev, breakTime }))
            }
            notice={settings.notice}
            setNotice={(notice) => setSettings((prev) => ({ ...prev, notice }))}
            bookingWindow={settings.bookingWindow}
            setBookingWindow={(bookingWindow) =>
              setSettings((prev) => ({ ...prev, bookingWindow }))
            }
          />
        </div>
      </div>

      {/* Floating booking page bar */}
      <div className="fixed bottom-6 right-6 z-30 flex items-center gap-3 rounded-full border border-gray-200 bg-white px-4 py-2 shadow-lg">
        <Globe2 size={14} />
        <div className="hidden sm:block">
          <p className="text-[10px] text-gray-500">Your booking page</p>
          <p className="text-xs font-semibold">creator.link/aisha</p>
        </div>
        <button
          onClick={copyLink}
          className="flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-semibold"
        >
          {copyDone ? <Check size={13} /> : <Copy size={13} />}
          {copyDone ? "Copied" : "Copy"}
        </button>
        <button
          onClick={() => window.open("/book/aisha", "_blank")}
          className="flex items-center gap-1 rounded-full bg-[#19181d] px-4 py-2 text-xs font-semibold text-white"
        >
          <ExternalLink size={12} />
          Open
        </button>
      </div>

      {/* Save toast */}
      {toast && (
        <div className="fixed bottom-8 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl bg-[#299568] px-5 py-3 text-xs font-medium text-white shadow-lg">
          <Check size={16} />
          Availability saved · Your booked calls stay as they are
        </div>
      )}

      {/* Unsaved changes modal */}
      {leaveModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[440px] rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold">Save changes to availability?</h2>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              You changed your weekly hours. If you leave now, these changes
              won't be saved.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                onClick={discardAndLeave}
                className="rounded-xl border border-gray-200 py-3 text-xs font-semibold"
              >
                Discard
              </button>
              <button
                onClick={saveAndLeave}
                className="rounded-xl bg-[#19181d] py-3 text-xs font-semibold text-white"
              >
                Save and leave
              </button>
            </div>

            <button
              onClick={() => setLeaveModal(false)}
              className="mt-4 w-full py-2 text-xs font-semibold text-gray-600"
            >
              Keep editing
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
