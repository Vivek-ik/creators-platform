import { AlertTriangle } from "lucide-react";

type Props = {
  message: string | null;
  className?: string;
};

export default function AuthError({ message, className = "" }: Props) {
  if (!message) return null;

  return (
    <p
      className={`mt-2 flex items-center gap-0.5 text-xs ${className}`}
      role="alert"
    >
      <AlertTriangle size={14} className="shrink-0" />
      <span className="text-red-600">{message}</span>
    </p>
  );
}
