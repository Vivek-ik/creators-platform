import { useState } from "react";
import { useNavigate } from "react-router-dom";
import WebsitePreview from "../components/website-setup/WebsitePreview";
import CustomizePanel from "../components/website-setup/CustomizePanel";
import BenefitsPanel from "../components/website-setup/BenefitsPanel";
import { useAppSelector } from "../app/hooks";

const getOnboardingKey = (email?: string, phone?: string) => {
  if (email?.trim()) {
    return `creators_onboarding_completed_email_${email.trim().toLowerCase()}`;
  }

  if (phone?.trim()) {
    return `creators_onboarding_completed_phone_${phone.replace(/\D/g, "").slice(-10)}`;
  }

  return "creators_onboarding_completed_guest";
};
export default function WebsiteSetupPage() {
  const navigate = useNavigate();
  const userEmail = useAppSelector((state) => state.auth.email);

  const [color, setColor] = useState("#5929f5");
  const [font, setFont] = useState("Geist, Arial, sans-serif");

  const completeOnboarding = () => {
    localStorage.setItem(getOnboardingKey(userEmail), "true");
  };

  const handleComplete = () => {
    localStorage.setItem(
      `creator_website_theme_${userEmail?.trim().toLowerCase() || "guest"}`,
      JSON.stringify({ color, font }),
    );

    const users = JSON.parse(localStorage.getItem("creators_users") || "[]");

    const updatedUsers = users.map((user: any) => {
      if (
        user.email?.trim().toLowerCase() === userEmail?.trim().toLowerCase()
      ) {
        return {
          ...user,
          websiteSetupCompleted: true,
        };
      }

      return user;
    });

    localStorage.setItem("creators_users", JSON.stringify(updatedUsers));

    completeOnboarding();
    navigate("/dashboard/bookings", { replace: true });
  };

  const handleSkip = () => {
    completeOnboarding();
    navigate("/dashboard/bookings", { replace: true });
  };

  return (
    <main className="min-h-screen bg-white px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1320px]">
        <header className="mb-10 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#303039] sm:text-[30px]">
            Here's your website
          </h1>
          <p className="mt-1 text-sm text-gray-500 sm:text-base">
            Preview and customize the look — you can always change this later.
          </p>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
          <WebsitePreview color={color} font={font} />

          <div className="space-y-3">
            <CustomizePanel
              color={color}
              setColor={setColor}
              font={font}
              setFont={setFont}
            />
            <BenefitsPanel />
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleComplete}
            className="rounded-lg bg-[#5929f5] px-6 py-4 text-sm font-medium text-white transition hover:bg-[#4820d5]"
          >
            Complete Building the Website
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="rounded-lg border border-[#dedede] bg-[#fafafa] px-8 py-4 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Skip to Dashboard
          </button>
        </div>
      </div>
    </main>
  );
}
