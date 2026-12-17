import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  CalendarClock,
  LayoutDashboard,
  Settings,
  Sparkles,
  Video,
  ChevronDown,
  Menu,
  Bell,
  ExternalLink,
  LogOut,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { signOut } from "../features/auth/authSlice";

const nav = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/bookings", label: "Bookings", icon: CalendarDays },
  { to: "/availability", label: "Availability", icon: CalendarClock },
  { to: "/services", label: "Services", icon: Video },
];
export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const title =
    nav.find((n) => n.to === location.pathname)?.label || "Settings";
  const sidebar = (
    <aside className="flex h-full w-[248px] shrink-0 flex-col border-r border-line bg-white">
      <div className="flex h-[68px] items-center gap-2.5 border-b border-line px-6">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-white">
          <Sparkles size={17} />
        </div>
        <span className="text-[17px] font-bold tracking-tight">
          Creators<span className="text-brand">.</span>app
        </span>
      </div>
      <div className="px-4 pt-6">
        <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[.13em] text-gray-400">
          Workspace
        </p>
        <nav className="space-y-1">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? "bg-[#f1efff] text-brand" : "text-gray-600 hover:bg-gray-50 hover:text-ink"}`
              }
            >
              <n.icon size={17} />
              {n.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="mt-7 px-4">
        <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[.13em] text-gray-400">
          Manage
        </p>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? "bg-[#f1efff] text-brand" : "text-gray-600 hover:bg-gray-50"}`
          }
        >
          <Settings size={17} />
          Settings
        </NavLink>
      </div>
      <div className="mt-auto p-4">
        <div className="rounded-xl border border-line bg-gray-50 p-3">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-[#e9e3ff] text-xs font-bold text-brand">
              {user.displayName
                .split(" ")
                .map((x) => x[0])
                .join("")}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">
                {user.displayName}
              </p>
              <p className="truncate text-[11px] text-muted">
                @{user.username}
              </p>
            </div>
            <button
              onClick={() => {
                dispatch(signOut());
                navigate("/auth");
              }}
              title="Sign out"
              className="rounded-md p-1.5 text-muted hover:bg-white"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="flex min-h-screen">
        <div className="hidden lg:block">{sidebar}</div>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              className="absolute inset-0 bg-black/30"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative h-full w-[270px]">
              {sidebar}
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-5 rounded-md bg-white p-1"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur md:px-8">
            <div className="flex items-center gap-3">
              <button
                className="rounded-md p-2 hover:bg-gray-100 lg:hidden"
                onClick={() => setMobileOpen(true)}
              >
                <Menu size={18} />
              </button>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="hidden text-[11px] text-muted sm:block">
                  Manage your creator business
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`/book/${user.username}`}
                target="_blank"
                rel="noreferrer"
                className="hidden items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 sm:inline-flex"
              >
                View booking page <ExternalLink size={13} />
              </a>
              <button className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100">
                <Bell size={17} />
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand" />
              </button>
              <div className="ml-1 grid h-8 w-8 place-items-center rounded-full bg-[#e9e3ff] text-xs font-bold text-brand">
                {user.displayName
                  .split(" ")
                  .map((x) => x[0])
                  .join("")}
              </div>
            </div>
          </header>
          <main className="mx-auto max-w-[1440px] p-4 md:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
