import { Mail, Smartphone, Sparkles } from "lucide-react";
import { Button, Input } from "./ui";
import AuthError from "./AuthError";
import AppleIcon from "../assets/AppleIcon.jsx";
import GoogleIcon from "../assets/GoogleIcon.jsx";

type Props = {
  authMode: "email" | "mobile";
  email: string;
  phone: string;
  error: string | null;
  validEmail: boolean;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onModeChange: () => void;
  onContinue: () => void;
};

export default function AuthEntryStep({
  authMode,
  email,
  phone,
  error,
  validEmail,
  onEmailChange,
  onPhoneChange,
  onModeChange,
  onContinue,
}: Props) {
  return (
    <>
      <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-gray-100 text-gray-500">
        <Sparkles size={27} />
      </div>

      <h1 className="text-center text-xl font-bold">Welcome to Creators.app</h1>

      <p className="mb-8 mt-2 text-center text-sm text-muted">
        Please sign in or sign up below.
      </p>

      <div className="mb-5 flex items-center justify-between text-sm">
        <b>{authMode === "email" ? "Email" : "Mobile number"}</b>

        <button
          onClick={onModeChange}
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
          onChange={(e) => onEmailChange(e.target.value)}
        />
      ) : (
        <Input
          type="tel"
          placeholder="+91 00000 00000"
          value={phone}
          onChange={(e) => onPhoneChange(e.target.value)}
        />
      )}

      <AuthError message={error} />

      <Button
        className="mt-5 w-full"
        disabled={
          authMode === "email"
            ? !validEmail
            : phone.replace(/\D/g, "").length < 10
        }
        onClick={onContinue}
      >
        {authMode === "email" ? "Continue with Email" : "Send Code"}
      </Button>

      {authMode === "email" && (
        <div className="my-7 border-t border-line pt-7">
          <button
            type="button"
            className="mb-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-line text-sm font-semibold"
          >
            <GoogleIcon />
            Sign in with Google
          </button>

          <button
            type="button"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-line text-sm font-semibold"
          >
            <AppleIcon />
            Sign in with Apple
          </button>
        </div>
      )}
    </>
  );
}
