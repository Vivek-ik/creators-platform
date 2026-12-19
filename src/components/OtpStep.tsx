import { Button } from "./ui";
import AuthError from "./AuthError";

type Props = {
  phone: string;
  otp: string;
  error: string | null;
  resendTimer: number;
  onOtpChange: (value: string) => void;
  onResend: () => void;
  onSubmit: () => void;
  formatPhone: (value: string) => string;
};

export default function OtpStep({
  phone,
  otp,
  error,
  resendTimer,
  onOtpChange,
  onResend,
  onSubmit,
  formatPhone,
}: Props) {
  return (
    <>
      <h2 className="text-lg font-semibold">Enter verification code</h2>

      <p className="mb-6 mt-1 text-sm text-muted">
        We sent a 6-digit code to {formatPhone(phone)}.
      </p>

      <div className="mb-6 grid grid-cols-6 gap-2 sm:gap-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <input
            key={index}
            id={`otp-${index}`}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={otp[index] || ""}
            onChange={(e) => {
              const digit = e.target.value.replace(/\D/g, "");
              const next = otp.split("");
              next[index] = digit;
              onOtpChange(next.join("").slice(0, 6));

              if (digit && index < 5) {
                document.getElementById(`otp-${index + 1}`)?.focus();
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !otp[index] && index > 0) {
                document.getElementById(`otp-${index - 1}`)?.focus();
              }
            }}
            className={`h-14 w-full rounded-lg border text-center text-xl font-semibold outline-none ${
              error ? "border-red-500 text-red-600" : "border-line text-ink"
            }`}
          />
        ))}
      </div>

      <AuthError message={error} />

      <div className="my-6 text-center">
        {resendTimer > 0 ? (
          <p className="text-xs text-gray-400">
            Didn't receive the code? Resend in 00:
            {String(resendTimer).padStart(2, "0")}
          </p>
        ) : (
          <p className="text-xs text-gray-500">
            Didn't receive the code?{" "}
            <button onClick={onResend} className="font-semibold">
              Resend code
            </button>
          </p>
        )}
      </div>

      <Button className="w-full" disabled={otp.length !== 6} onClick={onSubmit}>
        Verify
      </Button>
    </>
  );
}
