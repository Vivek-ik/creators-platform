import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Mail, Smartphone, Sparkles, ArrowLeft } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import {
  setAuthMode,
  setEmail,
  setPhone,
  setAuthError,
  signIn,
} from "../features/auth/authSlice";
import { Button, Input } from "../components/ui";

type Step =
  | "entry"
  | "password"
  | "forgotPassword"
  | "resetSent"
  | "create"
  | "otp"
  | "profile";
export function AuthPage() {
  const dispatch = useAppDispatch(),
    navigate = useNavigate();
  const { authMode, email, phone, error } = useAppSelector((s) => s.auth);
  const [isNewAccount, setIsNewAccount] = useState(false);
  const [step, setStep] = useState<Step>("entry"),
    [password, setPassword] = useState(""),
    [show, setShow] = useState(false),
    [otp, setOtp] = useState(""),
    [first, setFirst] = useState("Aanya"),
    [last, setLast] = useState("Kapoor"),
    [username, setUsername] = useState("aanya");
  const [resendTimer, setResendTimer] = useState(30);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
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
          "Password must be at least 8 characters and include a number and a symbol.",
        ),
      );
      return;
    }

    dispatch(setAuthError(null));
    setStep("profile");
  };
  const enter = () => {
    if (authMode === "email" && !validEmail) {
      dispatch(setAuthError("Please enter a valid email address."));
      return;
    }

    if (authMode === "mobile" && phone.replace(/\D/g, "").length < 10) {
      dispatch(setAuthError("Please enter a valid mobile number."));
      return;
    }

    dispatch(setAuthError(null));

    if (authMode === "mobile") {
      setIsNewAccount(false);
      setResendTimer(30);
      setOtp("");
      setStep("otp");
    } else {
      setIsNewAccount(false);
      setPassword("");
      setStep("password");
    }
  };
  const submit = () => {
    dispatch(setAuthError(null));

    // Existing account: email + password
    if (step === "password") {
      if (password !== "Creator@2026") {
        dispatch(setAuthError("Incorrect password. Please try again."));
        return;
      }

      dispatch(signIn());
      navigate("/");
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

      if (isNewAccount) {
        setPassword("");
        setStep("profile");
      } else {
        dispatch(signIn());
        navigate("/");
      }

      return;
    }

    // Complete new account profile
    if (step === "profile") {
      if (!first.trim() || !last.trim()) {
        dispatch(setAuthError("Please enter your first and last name."));
        return;
      }

      if (username.trim().length < 3) {
        dispatch(setAuthError("Username must be at least 3 characters."));
        return;
      }

      dispatch(setAuthError(null));
      dispatch(signIn());
      navigate("/");
    }
  };
  const goCreate = () => {
    setIsNewAccount(true);
    setPassword("");
    setOtp("");
    dispatch(setAuthError(null));
    setStep("create");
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
    <div className="flex min-h-screen items-center justify-center bg-[#fafafa] px-4 py-10">
      <div className="fixed inset-0 -z-0 overflow-hidden opacity-40">
        <div className="absolute left-1/2 top-[16%] h-44 w-[680px] -translate-x-1/2 rounded-full bg-gray-100 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-[45vh] w-[70vw] -translate-x-1/2 bg-gray-100 blur-2xl" />
      </div>
      <section className="relative z-10 w-full max-w-[560px] rounded-2xl border border-gray-200 bg-white px-7 py-9 shadow-panel sm:px-12">
        {step === "entry" ? (
          <>
            <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-gray-100 text-gray-500">
              <Sparkles size={27} />
            </div>
            <h1 className="text-center text-xl font-bold">
              Welcome to Creators.app
            </h1>
            <p className="mb-8 mt-2 text-center text-sm text-muted">
              Please sign in or sign up below.
            </p>
            <div className="mb-5 flex items-center justify-between text-sm">
              <b>{authMode === "email" ? "Email" : "Mobile number"}</b>
              <button
                onClick={() =>
                  dispatch(
                    setAuthMode(authMode === "email" ? "mobile" : "email"),
                  )
                }
                className="flex items-center gap-1.5 font-semibold text-gray-600"
              >
                {authMode === "email" ? (
                  <>
                    <Smartphone size={14} /> Use Mobile Number
                  </>
                ) : (
                  <>
                    <Mail size={14} /> Use Email
                  </>
                )}
              </button>
            </div>
            {authMode === "email" ? (
              <Input
                type="email"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => dispatch(setEmail(e.target.value))}
              />
            ) : (
              <Input
                type="tel"
                placeholder="+91 00000 00000"
                value={phone}
                onChange={(e) =>
                  dispatch(setPhone(formatIndianPhone(e.target.value)))
                }
              />
            )}
            {error && (
              <p className="mt-2 text-xs text-red-600" role="alert">
                {error}
              </p>
            )}
            <Button
              className="mt-5 w-full"
              disabled={
                authMode === "email"
                  ? !validEmail
                  : phone.replace(/\D/g, "").length < 10
              }
              onClick={enter}
            >
              {authMode === "email" ? "Continue with Email" : "Send Code"}
            </Button>
            {authMode === "email" && (
              <div className="my-7 border-t border-line pt-7">
                <button
                  onClick={() => {
                    dispatch(
                      setAuthError(
                        "Google OAuth needs to be configured for this project.",
                      ),
                    );
                  }}
                  className="mb-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-line text-sm font-semibold"
                >
                  <span className="font-bold text-blue-500">G</span> Sign in
                  with Google
                </button>
                <button
                  onClick={() =>
                    dispatch(
                      setAuthError(
                        "Apple OAuth needs to be configured for this project.",
                      ),
                    )
                  }
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-line text-sm font-semibold"
                >
                  ● Sign in with Apple
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <button
              onClick={() => {
                setStep("entry");
                dispatch(setAuthError(null));
              }}
              className="mb-7 text-gray-500"
            >
              <ArrowLeft size={18} />
            </button>
            {step !== "otp" && step !== "profile" && (
              <div className="mb-7 flex justify-between rounded-lg bg-[#f3f2ef] px-4 py-4 text-sm">
                <span>
                  {authMode === "email" ? email : formatIndianPhone(phone)}
                </span>
                <button
                  onClick={() => setStep("entry")}
                  className="font-semibold"
                >
                  Edit
                </button>
              </div>
            )}
            {step === "password" && (
              <>
                <h2 className="text-lg font-semibold">Enter your password</h2>
                <p className="mb-6 mt-1 text-sm text-muted">
                  Welcome back! Enter your password to continue.
                </p>
                <div className="relative">
                  <Input
                    type={show ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-11"
                  />
                  {error && (
                    <p className="mt-2 text-xs text-red-600" role="alert">
                      {error}
                    </p>
                  )}
                  <button
                    onClick={() => setShow(!show)}
                    className="absolute right-3 top-2.5 text-gray-500"
                  >
                    <Eye size={18} />
                  </button>
                </div>
                <div className="mb-6 mt-3 text-right">
                  <button
                    onClick={() => {
                      dispatch(setAuthError(null));
                      setStep("forgotPassword");
                    }}
                    className="text-sm font-semibold"
                  >
                    Forgot password?
                  </button>
                </div>
                <Button
                  disabled={password.length < 8}
                  className="w-full"
                  onClick={submit}
                >
                  Log In
                </Button>
                <p className="mt-5 text-center text-sm text-muted">
                  New to Creators.app?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewAccount(true);
                      dispatch(setAuthError(null));
                    }}
                    className="font-semibold text-ink"
                  >
                    Sign up
                  </button>
                </p>
              </>
            )}
            {step === "create" && (
              <>
                <h2 className="text-lg font-semibold">Create a password</h2>
                <p className="mb-6 mt-1 text-sm text-muted">
                  You're creating a new Creators.app account.
                </p>
                <div className="relative">
                  <Input
                    type={show ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-11"
                  />
                  {error && (
                    <p className="mt-2 text-xs text-red-600" role="alert">
                      {error}
                    </p>
                  )}
                  <button
                    onClick={() => setShow(!show)}
                    className="absolute right-3 top-2.5 text-gray-500"
                  >
                    <Eye size={18} />
                  </button>
                </div>
                <p className="mt-2 text-xs text-muted">
                  Use 8+ characters with a mix of letters, numbers &amp;
                  symbols.
                </p>
                <Button className="mt-6 w-full" onClick={finish}>
                  Create Account
                </Button>
              </>
            )}
            {step === "otp" && (
              <>
                <h2 className="text-lg font-semibold">
                  Enter verification code
                </h2>
                <p className="mb-6 mt-1 text-sm text-muted">
                  We sent a 6-digit code to {formatIndianPhone(phone)}.
                </p>
                <div className="mb-6 grid grid-cols-6 gap-2 sm:gap-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <input
                      key={index}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={otp[index] || ""}
                      onChange={(e) => {
                        const digit = e.target.value.replace(/\D/g, "");

                        const next = otp.split("");
                        next[index] = digit;
                        setOtp(next.join("").slice(0, 6));

                        if (digit && index < 5) {
                          document.getElementById(`otp-${index + 1}`)?.focus();
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !otp[index] && index > 0) {
                          document.getElementById(`otp-${index - 1}`)?.focus();
                        }
                      }}
                      id={`otp-${index}`}
                      className={`h-14 w-full rounded-lg border text-center text-xl font-semibold outline-none transition
                      ${
                        error
                          ? "border-red-500 text-red-600 focus:border-red-600 focus:ring-2 focus:ring-red-100"
                          : "border-line text-ink focus:border-ink focus:ring-2 focus:ring-gray-100"
                      }`}
                    />
                  ))}
                </div>
                {error && (
                  <p
                    className="mt-2 text-left text-xs text-red-600"
                    role="alert"
                  >
                    {error}
                  </p>
                )}
                <div className="my-6 text-center">
                  {resendTimer > 0 ? (
                    <p className="text-xs text-gray-400">
                      Didn't receive the code?{" "}
                      <span className="text-[#353241]">
                        Resend in 00:{String(resendTimer).padStart(2, "0")}
                      </span>
                    </p>
                  ) : (
                    <p className="text-xs text-gray-500">
                      Didn't receive the code?{" "}
                      <button
                        type="button"
                        className="text-[#353241] transition"
                        onClick={() => {
                          setResendTimer(30);
                          dispatch(setAuthError(null));

                          // Connect your resend OTP API here.
                        }}
                      >
                        Resend code
                      </button>
                    </p>
                  )}
                </div>
                <Button
                  className="w-full"
                  disabled={otp.length !== 6}
                  onClick={submit}
                >
                  Verify
                </Button>
              </>
            )}
            {step === "profile" && (
              <>
                <h2 className="mb-2 text-center text-2xl font-bold">
                  Complete your profile
                </h2>
                <p className="mb-7 text-center text-sm text-muted">
                  This is how fans will see you.
                </p>
                <div className="mx-auto mb-7 grid h-20 w-20 place-items-center rounded-full bg-gray-100 text-gray-400">
                  <Sparkles size={30} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs text-muted">
                    First Name
                    <Input
                      className="mt-1"
                      value={first}
                      onChange={(e) => setFirst(e.target.value)}
                    />
                  </label>
                  <label className="text-xs text-muted">
                    Last Name
                    <Input
                      className="mt-1"
                      value={last}
                      onChange={(e) => setLast(e.target.value)}
                    />
                  </label>
                </div>
                <label className="mt-5 block text-xs text-muted">
                  Username
                  <Input
                    className="mt-1"
                    value={username}
                    onChange={(e) =>
                      setUsername(
                        e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                      )
                    }
                  />
                </label>
                {error && (
                  <p className="mt-2 text-xs text-red-600" role="alert">
                    {error}
                  </p>
                )}
                <p className="my-4 text-center text-xs text-muted">
                  creators.app/{username || "username"}
                </p>
                <Button className="w-full" onClick={submit}>
                  Continue
                </Button>
              </>
            )}
            {step === "resetSent" && (
              <>
                <h2 className="text-lg font-semibold">Reset your password</h2>

                <p className="mb-7 mt-2 text-sm text-muted">
                  We'll send a reset link to the email above.
                </p>

                <Button
                  className="w-full"
                  onClick={() => {
                    dispatch(setAuthError(null));
                    setStep("resetSent");
                  }}
                >
                  Send Reset Link
                </Button>
              </>
            )}
          </>
        )}
        {step === "forgotPassword" && (
          <>
            <h2 className="text-lg font-semibold">Check your inbox</h2>

            <p className="mb-7 mt-2 text-sm leading-6 text-muted">
              We've sent a password reset link to {email}.
            </p>

            <Button
              className="w-full"
              onClick={() => {
                dispatch(setAuthError(null));
                setStep("password");
              }}
            >
              Back to Log In
            </Button>

            <p className="mt-6 text-left text-xs text-muted">
              Didn't get it?{" "}
              <button
                onClick={() => {
                  setStep("resetSent");
                }}
              >
                Resend link
              </button>
            </p>
          </>
        )}
      </section>
    </div>
  );
}
