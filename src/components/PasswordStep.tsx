import { Eye } from "lucide-react";
import { Button, Input } from "./ui";
import AuthError from "./AuthError";

type Props = {
  isCreate: boolean;
  password: string;
  show: boolean;
  error: string | null;
  onPasswordChange: (value: string) => void;
  onToggleShow: () => void;
  onSubmit: () => void;
};

export default function PasswordStep({
  isCreate,
  password,
  show,
  error,
  onPasswordChange,
  onToggleShow,
  onSubmit,
}: Props) {
  return (
    <>
      <h2 className="text-lg font-semibold">
        {isCreate ? "Create a password" : "Enter your password"}
      </h2>

      <p className="mb-6 mt-1 text-sm text-muted">
        {isCreate
          ? "You're creating a new Creators.app account."
          : "Welcome back! Enter your password to continue."}
      </p>

      <div className="relative">
        <Input
          type={show ? "text" : "password"}
          placeholder={isCreate ? "Create a password" : "Enter your password"}
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          className="pr-11"
        />

        <button
          type="button"
          onClick={onToggleShow}
          className="absolute right-3 top-2.5 text-gray-500"
        >
          <Eye size={18} />
        </button>
      </div>

      <AuthError message={error} />

      {isCreate && !error && (
        <p className="mt-2 text-xs text-muted">
          Use 8+ characters with a mix of letters, numbers & symbols.
        </p>
      )}

      <Button className="mt-6 w-full" onClick={onSubmit}>
        {isCreate ? "Create Account" : "Log In"}
      </Button>
    </>
  );
}
