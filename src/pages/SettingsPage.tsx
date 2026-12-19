import { useState } from "react";
import { Bell, Globe2, Link2, ShieldCheck, UserRound } from "lucide-react";
import { useAppSelector } from "../app/hooks";
import { Button, Input } from "../components/ui";

export function SettingsPage() {
  const auth = useAppSelector((s) => s.auth);
  const [name, setName] = useState(auth.displayName);
  const [username, setUsername] = useState(auth.username);
  const [saved, setSaved] = useState(false);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted">
          Manage your profile and booking preferences.
        </p>
      </div>
      <div className="grid gap-5 xl:grid-cols-[220px_1fr]">
        <nav className="h-fit rounded-xl border border-line bg-white p-2">
          <a
            href="#profile"
            className="flex items-center gap-2 rounded-lg bg-[#f1efff] px-3 py-2.5 text-sm font-semibold text-brand"
          >
            <UserRound size={16} /> Profile
          </a>
          <a
            href="#booking"
            className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
          >
            <CalendarDaysIcon /> Booking preferences
          </a>
          <a
            href="#notifications"
            className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
          >
            <Bell size={16} /> Notifications
          </a>
        </nav>
        <div className="space-y-5">
          <section
            id="profile"
            className="rounded-xl border border-line bg-white p-5 sm:p-6"
          >
            <h2 className="font-semibold">Public profile</h2>
            <p className="mt-1 text-xs text-muted">
              This information appears on your booking page.
            </p>
            <div className="mt-6 grid max-w-xl gap-4">
              <label className="text-xs font-medium text-gray-600">
                Display name
                <Input
                  className="mt-1.5"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label className="text-xs font-medium text-gray-600">
                Username
                <div className="mt-1.5 flex">
                  <span className="inline-flex items-center rounded-l-lg border border-r-0 border-line bg-gray-50 px-3 text-xs text-muted">
                    creators.app/
                  </span>
                  <Input
                    className="rounded-l-none"
                    value={username}
                    onChange={(e) =>
                      setUsername(
                        e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                      )
                    }
                  />
                </div>
              </label>
              <div>
                <Button
                  onClick={() => {
                    setSaved(true);
                    setTimeout(() => setSaved(false), 2200);
                  }}
                >
                  {saved ? "Saved" : "Save profile"}
                </Button>
              </div>
            </div>
          </section>
          <section
            id="booking"
            className="rounded-xl border border-line bg-white p-5 sm:p-6"
          >
            <h2 className="font-semibold">Booking preferences</h2>
            <p className="mt-1 text-xs text-muted">
              Control how customers can request sessions.
            </p>
            <div className="mt-5 space-y-4">
              <label className="flex items-center justify-between gap-4">
                <span>
                  <b className="block text-sm font-medium">Require approval</b>
                  <span className="text-xs text-muted">
                    Review new booking requests before confirming.
                  </span>
                </span>
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 accent-brand"
                />
              </label>
              <div className="border-t border-line pt-4" />
              <label className="flex items-center justify-between gap-4">
                <span>
                  <b className="block text-sm font-medium">
                    Allow rescheduling
                  </b>
                  <span className="text-xs text-muted">
                    Let customers request a different time.
                  </span>
                </span>
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 accent-brand"
                />
              </label>
            </div>
          </section>
          <section
            id="notifications"
            className="rounded-xl border border-line bg-white p-5 sm:p-6"
          >
            <h2 className="font-semibold">Notifications</h2>
            <div className="mt-5 space-y-4">
              <label className="flex items-center justify-between">
                <span className="text-sm">New booking requests</span>
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 accent-brand"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm">Booking reminders</span>
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 accent-brand"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-sm">Cancellation updates</span>
                <input
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 accent-brand"
                />
              </label>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
function CalendarDaysIcon() {
  return <Globe2 size={16} />;
}
