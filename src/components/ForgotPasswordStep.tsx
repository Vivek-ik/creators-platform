import { Button } from "./ui";

type Props = {
  email: string;
  onBack: () => void;
  onResend: () => void;
};

export default function ForgotPasswordStep({ email, onBack, onResend }: Props) {
  return (
    <>
      <h2 className="text-lg font-semibold">Check your inbox</h2>

      <p className="mb-7 mt-2 text-sm leading-6 text-muted">
        We've sent a password reset link to {email}.
      </p>

      <Button className="w-full" onClick={onBack}>
        Back to Log In
      </Button>

      <p className="mt-6 text-left text-xs text-muted">
        Didn't get it? <button onClick={onResend}>Resend link</button>
      </p>
    </>
  );
}
