import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "../components/AppLayout";
import { AuthPage } from "../pages/AuthPage";
import { DashboardPage } from "../pages/DashboardPage";
import { BookingsPage } from "../pages/BookingsPage";
import { AvailabilityPage } from "../pages/AvailabilityPage";
import { ServicesPage } from "../pages/ServicesPage";
import { PublicBookingPage } from "../pages/PublicBookingPage";
import { SettingsPage } from "../pages/SettingsPage";
import { useAppSelector } from "./hooks";

function Protected({ children }: { children: JSX.Element }) {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/auth" replace />;
}
export const router = createBrowserRouter([
  { path: "/auth", element: <AuthPage /> },
  { path: "/book/:username", element: <PublicBookingPage /> },
  {
    path: "/",
    element: (
      <Protected>
        <AppLayout />
      </Protected>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "bookings", element: <BookingsPage /> },
      { path: "availability", element: <AvailabilityPage /> },
      { path: "services", element: <ServicesPage /> },
      { path: "settings", element: <SettingsPage /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
