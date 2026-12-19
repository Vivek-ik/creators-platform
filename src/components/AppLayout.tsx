import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  CalendarDays,
  MessageCircle,
  ChartNoAxesColumn,
  BriefcaseBusiness,
  Zap,
  CalendarClock,
  Wallet,
  GraduationCap,
  ExternalLink,
  LogOut,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { signOut } from "../features/auth/authSlice";
import CallReminder from "./CallReminder";

const sections = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Home", to: "/dashboard/home", icon: Home },
      { label: "Bookings", to: "/dashboard/bookings", icon: CalendarDays },
      { label: "Messages", to: "/dashboard/messages", icon: MessageCircle },
      {
        label: "Analytics",
        to: "/dashboard/analytics",
        icon: ChartNoAxesColumn,
      },
    ],
  },
  {
    title: "MAIN",
    items: [
      {
        label: "Brands & Work",
        to: "/dashboard/brands",
        icon: BriefcaseBusiness,
        count: 3,
      },
      {
        label: "DM Automation",
        to: "/dashboard/automation",
        icon: Zap,
      },
      {
        label: "Scheduling Posts",
        to: "/dashboard/posts",
        icon: CalendarClock,
      },
    ],
  },
  {
    title: "MORE",
    items: [
      {
        label: "Wallet & Earnings",
        to: "/dashboard/wallet",
        icon: Wallet,
      },
      {
        label: "Learn & Earn",
        to: "/dashboard/learn",
        icon: GraduationCap,
      },
    ],
  },
];

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(true);

  const user = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const sidebar = (
    <aside className="flex h-full w-[266px] shrink-0 flex-col border-r border-[#e5e5e5] bg-[#F5F6F9]">
      {/* Logo */}
      <div className="flex h-[62px] items-center gap-2 border-b border-[#ededed] px-5">
        <div className="h-6 w-6 rounded-[7px] bg-[#19181d]" />
        <span className="text-[15px] font-bold tracking-tight text-[#292929]">
          Creators.app
        </span>
      </div>

      {/* Website */}
      <div className="px-5 pt-4">
        <p className="mb-3 text-[10px] font-medium text-[#888]">YOUR WEBSITE</p>

        <button
          type="button"
          onClick={() => navigate("/dashboard/website-setup")}
          className="flex h-[55px] w-full items-center gap-2 rounded-xl border border-[#e5e5e5] px-3 text-left transition hover:bg-gray-50"
        >
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#292929] text-[11px] font-semibold text-white">
            {user.displayName?.slice(0, 2).toUpperCase()}
          </div>

          <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-[#333]">
            creators.app/{user.username}
          </span>

          <ChevronRight size={16} className="shrink-0 text-[#888]" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="mt-6 flex-1 space-y-6 overflow-y-auto px-5">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="mb-2 px-2 text-[10px] font-medium text-[#888]">
              {section.title}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex h-[42px] items-center gap-3 rounded-lg px-3 text-[15px] transition ${
                        isActive
                          ? "bg-white font-normal text-[#19181d] border border-[#F0EEEB]"
                          : "font-normal text-[#555] hover:bg-[#f7f7f7]"
                      }`
                    }
                  >
                    <Icon size={16} strokeWidth={1.7} />
                    <span className="flex-1">{item.label}</span>

                    {"count" in item && item.count && (
                      <span className="grid h-[19px] min-w-[19px] place-items-center rounded-full bg-[#c94d68] px-1 text-[10px] font-semibold text-white">
                        {item.count}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Profile */}
      <div className="p-5">
        <div className="rounded-xl border border-[#e5e5e5] px-3 py-3">
          <button
            type="button"
            onClick={() => setProfileOpen((current) => !current)}
            className="flex w-full items-center gap-2"
          >
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#292929] text-[11px] font-semibold text-white">
              {user.displayName
                ?.split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </div>

            <div className="min-w-0 flex-1 text-left">
              <p className="truncate text-[12px] font-semibold text-[#292929]">
                {user.displayName}
              </p>
              <p className="truncate text-[10px] text-[#888]">{user.email}</p>
            </div>

            {profileOpen ? (
              <ChevronUp size={15} className="text-[#888]" />
            ) : (
              <ChevronDown size={15} className="text-[#888]" />
            )}
          </button>

          {profileOpen && (
            <div className="mt-3 border-t border-[#ededed] pt-2">
              <button
                type="button"
                onClick={() => {
                  dispatch(signOut());
                  navigate("/auth");
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs text-[#555] hover:bg-gray-50"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-white text-[#19181d]">
      <div className="flex min-h-screen">
        <div className="hidden lg:block">{sidebar}</div>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-black/40"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            />
            <div className="relative h-full w-[266px]">
              {sidebar}
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-4 rounded-md bg-white p-1"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex h-[60px] items-center border-b border-[#ededed] px-4 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 hover:bg-gray-100"
            >
              <Menu size={19} />
            </button>
          </div>

          <main className="mx-auto max-w-[1440px] p-4 md:p-8">
            <Outlet />
          </main>
          <CallReminder />
        </div>
      </div>
    </div>
  );
}
