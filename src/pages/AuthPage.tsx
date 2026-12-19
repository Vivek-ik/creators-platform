import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ChevronsLeft } from "lucide-react";

import { LandingPage } from "./LandingPage";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import {
  setAuthMode,
  setEmail,
  setPhone,
  setAuthError,
  setProfile,
  signIn,
} from "../features/auth/authSlice";

import AuthEntryStep from "../components/AuthEntryStep";
import PasswordStep from "../components/PasswordStep";
import OtpStep from "../components/OtpStep";
import ProfileStep from "../components/ProfileStep";
import ForgotPasswordStep from "../components/ForgotPasswordStep";

type Step =
  | "entry"
  | "password"
  | "forgotPassword"
  | "resetSent"
  | "create"
  | "otp"
  | "profile";

const USERS_KEY = "creators_users";

type StoredUser = {
  email?: string;
  password: string;
  first: string;
  last: string;
  username: string;
  avatar?: string;
  phone?: string;
  websiteSetupCompleted?: boolean;
};

const getUsers = (): StoredUser[] => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
};
export function AuthPage() {
  const dispatch = useAppDispatch(),
    navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { authMode, email, phone, error } = useAppSelector((s) => s.auth);
  const [isNewAccount, setIsNewAccount] = useState(
    searchParams.get("mode") === "create",
  );

  const [profileError, setProfileError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [userNameError, setUserNameError] = useState<string | null>(null);

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("entry"),
    [password, setPassword] = useState(""),
    [show, setShow] = useState(false),
    [otp, setOtp] = useState(""),
    [first, setFirst] = useState(""),
    [last, setLast] = useState(""),
    [username, setUsername] = useState("");

  const [resendTimer, setResendTimer] = useState(30);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  useEffect(() => {
    if (step !== "otp" || resendTimer === 0) return;

    const timer = setInterval(() => {
      setResendTimer((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [step, resendTimer]);

  const finish = () => {
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[^A-Za-z0-9]/.test(password);

    if (password.length < 8 || !hasNumber || !hasSymbol) {
      dispatch(
        setAuthError(
          "Password must be 8+ characters and include a letter, a number, and a symbol.",
        ),
      );
      return;
    }

    dispatch(setAuthError(null));
    setStep("profile");
  };
  const enter = () => {
    if (authMode === "email") {
      if (!validEmail) {
        dispatch(setAuthError("Please enter a valid email address."));
        return;
      }

      const registered = getUsers().some(
        (user) => user?.email?.toLowerCase() === email.trim().toLowerCase(),
      );

      if (isNewAccount && registered) {
        setStep("password");
        return;
      }

      if (!isNewAccount && !registered) {
        setStep("create");
        return;
      }
    }

    if (authMode === "mobile" && phone.replace(/\D/g, "").length < 10) {
      dispatch(setAuthError("Please enter a valid mobile number."));
      return;
    }

    dispatch(setAuthError(null));

    if (authMode === "mobile") {
      setResendTimer(30);
      setOtp("");
      setStep("otp");
    } else {
      setPassword("");
      setStep(isNewAccount ? "create" : "password");
    }
  };

  const submit = () => {
    dispatch(setAuthError(null));
    if (step === "password") {
      const user = getUsers().find(
        (user) => user.email?.toLowerCase() === email.trim().toLowerCase(),
      );

      if (!user?.email || user.password !== password) {
        dispatch(setAuthError("Incorrect password. Please try again."));
        return;
      }

      // Load the profile belonging to this account
      dispatch(setEmail(user.email));

      dispatch(
        setProfile({
          displayName: `${user.first} ${user.last}`,
          username: user.username,
          avatar: user.avatar || "",
        }),
      );

      dispatch(signIn());
      navigate("/dashboard");
      return;
    }

    // New account: create password, then complete profile
    if (step === "create") {
      finish();
      return;
    }

    // Mobile: verify OTP
    if (step === "otp") {
      if (otp.length !== 6 || otp !== "482916") {
        dispatch(
          setAuthError("That code doesn't look right. Check it and try again."),
        );
        return;
      }

      const normalizedPhone = phone.replace(/\D/g, "").slice(-10);
      const existingUser = getUsers().find(
        (user) => user.phone?.replace(/\D/g, "").slice(-10) === normalizedPhone,
      );

      if (existingUser) {
        dispatch(
          setProfile({
            displayName: `${existingUser.first} ${existingUser.last}`,
            username: existingUser.username,
            avatar: existingUser.avatar || "",
          }),
        );

        if (existingUser.email) {
          dispatch(setEmail(existingUser.email));
        }

        dispatch(signIn());
        navigate("/dashboard");
      } else {
        setPassword("");
        setStep("profile");
      }

      return;
    }

    // Complete new account profile
    if (step === "profile") {
      setProfileError(null);
      setUserNameError(null);

      if (!first.trim() || !last.trim()) {
        setProfileError("Please enter your first and last name.");
        return;
      }

      if (username.trim().length < 3) {
        setProfileError("Username must be at least 3 characters.");
        return;
      }

      const users = getUsers();

      if (
        users.some(
          (user) =>
            user.username.toLowerCase() === username.trim().toLowerCase(),
        )
      ) {
        setUserNameError("This username is already taken.");
        return;
      }

      if (!profileImage) {
        setPhotoError("A profile photo is required.");
        return;
      }
      const normalizedPhone = phone.replace(/\D/g, "").slice(-10);

      if (authMode === "email") {
        const normalizedEmail = email.trim().toLowerCase();

        const alreadyRegistered = users.some(
          (user) => user.email?.toLowerCase() === normalizedEmail,
        );

        if (alreadyRegistered) {
          setProfileError("This email is already registered.");
          return;
        }

        const newUser: StoredUser = {
          email: normalizedEmail,
          password,
          first: first.trim(),
          last: last.trim(),
          username: username.trim(),
          avatar: profileImage,
          websiteSetupCompleted: false,
        };

        localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
        dispatch(setEmail(newUser.email!));
      } else {
        const alreadyRegistered = users.some(
          (user) =>
            user.phone?.replace(/\D/g, "").slice(-10) === normalizedPhone,
        );

        if (alreadyRegistered) {
          setProfileError("This phone number is already registered.");
          return;
        }

        const newUser: StoredUser = {
          email: "",
          password: "",
          phone,
          first: first.trim(),
          last: last.trim(),
          username: username.trim(),
          avatar: profileImage,
          websiteSetupCompleted: false,
        };

        localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
        dispatch(setPhone(phone));
      }

      dispatch(
        setProfile({
          displayName: `${first.trim()} ${last.trim()}`,
          username: username.trim(),
          avatar: profileImage,
        }),
      );

      dispatch(setAuthError(null));
      dispatch(signIn());
      navigate("/dashboard/website-setup");
      return;
    }
  };

  const formatIndianPhone = (value: string) => {
    let digits = value.replace(/\D/g, "");

    // Remove country code if user types or pastes +91
    if (digits.startsWith("91")) {
      digits = digits.slice(2);
    }

    digits = digits.slice(0, 10);

    if (!digits) return "";

    if (digits.length <= 5) {
      return `+91 ${digits}`;
    }

    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4 py-10">
      {/* Blurred landing page background */}
      <div className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden">
        <div className="h-full w-full scale-[1.01] blur-[3px] opacity-50">
          <LandingPage />
        </div>
        <div className="absolute inset-0 bg-white/40" />
      </div>
  <button
  type="button"
  onClick={() => navigate('/')}
  className="fixed left-4 top-4 z-30 flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white/90 text-gray-600 shadow-sm transition hover:bg-gray-100 hover:text-black sm:left-6 sm:top-6 sm:h-10 sm:w-10 lg:left-10 lg:top-10"
  aria-label="Back to landing page"
>
  <ChevronsLeft className="h-5 w-5 sm:h-[22px] sm:w-[22px]" />
</button>
      
      <section className="relative z-10 w-full max-w-[560px] rounded-2xl border border-gray-200 bg-white px-7 py-9 shadow-panel sm:px-12">
        {step !== "entry" && (
          <button
            onClick={() => {
              setStep("entry");
              dispatch(setAuthError(null));
            }}
            className="mb-7 text-gray-500"
          >
            <ArrowLeft size={18} />
          </button>
        )}

        {step !== "entry" && step !== "otp" && step !== "profile" && (
          <div className="mb-7 flex justify-between rounded-lg bg-[#f3f2ef] px-4 py-4 text-sm">
            <span>
              {authMode === "email" ? email : formatIndianPhone(phone)}
            </span>
            <button onClick={() => setStep("entry")} className="font-semibold">
              Edit
            </button>
          </div>
        )}

        {step === "entry" && (
          <AuthEntryStep
            authMode={authMode}
            email={email}
            phone={phone}
            error={error}
            validEmail={validEmail}
            onEmailChange={(value) => {
              dispatch(setEmail(value));
              dispatch(setAuthError(null));
            }}
            onPhoneChange={(value) =>
              dispatch(setPhone(formatIndianPhone(value)))
            }
            onModeChange={() =>
              dispatch(setAuthMode(authMode === "email" ? "mobile" : "email"))
            }
            onContinue={enter}
          />
        )}

        {(step === "password" || step === "create") && (
          <PasswordStep
            isCreate={step === "create"}
            password={password}
            show={show}
            error={error}
            onPasswordChange={setPassword}
            onToggleShow={() => setShow(!show)}
            onSubmit={submit}
          />
        )}

        {step === "otp" && (
          <OtpStep
            phone={phone}
            otp={otp}
            error={error}
            resendTimer={resendTimer}
            formatPhone={formatIndianPhone}
            onOtpChange={setOtp}
            onResend={() => {
              setResendTimer(30);
              dispatch(setAuthError(null));
            }}
            onSubmit={submit}
          />
        )}

        {step === "profile" && (
          <ProfileStep
            profileImage={profileImage}
            photoError={photoError}
            profileError={profileError}
            userNameError={userNameError}
            first={first}
            last={last}
            username={username}
            onPhotoChange={(image) => {
              setProfileImage(image);
              setPhotoError(null);
            }}
            onPhotoError={setPhotoError}
            onFirstChange={(value) => {
              setFirst(value);
              setProfileError(null);
            }}
            onLastChange={(value) => {
              setLast(value);
              setProfileError(null);
            }}
            onUsernameChange={(value) => {
              setUsername(value.toLowerCase().replace(/[^a-z0-9_]/g, ""));
              setUserNameError(null);
              setProfileError(null);
            }}
            onSubmit={submit}
          />
        )}

        {step === "forgotPassword" && (
          <ForgotPasswordStep
            email={email}
            onBack={() => {
              dispatch(setAuthError(null));
              setStep("password");
            }}
            onResend={() => setStep("resetSent")}
          />
        )}
      </section>
    </div>
  );
}
