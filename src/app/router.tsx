import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";

import { AppLayout } from "../components/AppLayout";
import { AuthPage } from "../pages/AuthPage";
import { LandingPage } from "../pages/LandingPage";
import { DashboardPage } from "../pages/DashboardPage";
import { BookingsPage } from "../pages/BookingsPage";
import { AvailabilityPage } from "../pages/AvailabilityPage";
import { ServicesPage } from "../pages/ServicesPage";
import { PublicBookingPage } from "../pages/PublicBookingPage";
import { SettingsPage } from "../pages/SettingsPage";
import WebsiteSetupPage from "../pages/WebsiteSetupPage";
import { useAppSelector } from "./hooks";

const ONBOARDING_KEY = "creators_onboarding_completed";

const getOnboardingKey = (email?: string, phone?: string) => {
  if (email?.trim()) {
    return `creators_onboarding_completed_email_${email.trim().toLowerCase()}`;
  }

  if (phone?.trim()) {
    return `creators_onboarding_completed_phone_${phone.replace(/\D/g, "").slice(-10)}`;
  }

  return "creators_onboarding_completed_guest";
};

function WebsiteSetupEntry() {
  const { email, phone } = useAppSelector((state) => state.auth);

  const completed =
    localStorage.getItem(getOnboardingKey(email, phone)) === "true";

  return completed ? (
    <Navigate to="/dashboard/bookings" replace />
  ) : (
    <WebsiteSetupPage />
  );
}

export const completeWebsiteSetup = (email?: string, phone?: string) => {
  const key = getOnboardingKey(email, phone);

  localStorage.setItem(key, "true");
};

function Protected() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  return isAuthenticated ? <Outlet /> : <Navigate to="/auth" replace />;
}

function DashboardEntry() {
  const { email, phone } = useAppSelector((state) => state.auth);

  const completed = localStorage.getItem(getOnboardingKey(email, phone)) === "true";

  return (
    <Navigate
      to={completed ? "/dashboard/bookings" : "/dashboard/website-setup"}
      replace
    />
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/auth",
    element: <AuthPage />,
  },
  {
    path: "/book/:username",
    element: <PublicBookingPage />,
  },
  {
    path: "/dashboard",
    element: <Protected />,
    children: [
      {
        index: true,
        element: <DashboardEntry />,
      },

      // First-time website setup — NO SIDEBAR
      {
        path: "website-setup",
        element: <WebsiteSetupEntry />,
      },

      // Normal dashboard pages — WITH SIDEBAR
      {
        element: <AppLayout />,
        children: [
          {
            path: "bookings",
            element: <BookingsPage />,
          },
          {
            path: "availability",
            element: <AvailabilityPage />,
          },
          {
            path: "services",
            element: <ServicesPage />,
          },
          {
            path: "settings",
            element: <SettingsPage />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
