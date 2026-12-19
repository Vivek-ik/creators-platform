import { Button, Input } from "./ui";
import ProfilePhotoUpload from "./ProfilePhotoUpload";
import AuthError from "./AuthError";

type Props = {
  profileImage: string | null;
  photoError: string | null;
  profileError: string | null;
  userNameError: string | null;
  first: string;
  last: string;
  username: string;
  onPhotoChange: (image: string | null) => void;
  onPhotoError: (error: string | null) => void;
  onFirstChange: (value: string) => void;
  onLastChange: (value: string) => void;
  onUsernameChange: (value: string) => void;
  onSubmit: () => void;
};

export default function ProfileStep({
  profileImage,
  photoError,
  profileError,
  userNameError,
  first,
  last,
  username,
  onPhotoChange,
  onPhotoError,
  onFirstChange,
  onLastChange,
  onUsernameChange,
  onSubmit,
}: Props) {
  return (
    <>
      <h2 className="mb-2 text-center text-2xl font-bold">
        Complete your profile
      </h2>

      <p className="mb-7 text-center text-sm text-muted">
        This is how fans will see you.
      </p>

      <ProfilePhotoUpload
        value={profileImage}
        onChange={onPhotoChange}
        error={photoError}
        setError={onPhotoError}
      />

      <div className="grid grid-cols-2 gap-3">
        <label className="text-[13px] text-muted">
          First Name
          <Input
            className="mt-1"
            placeholder="First Name"
            value={first}
            onChange={(e) => onFirstChange(e.target.value)}
          />
        </label>

        <label className="text-[13px] text-muted">
          Last Name
          <Input
            className="mt-1"
            placeholder="Last Name"
            value={last}
            onChange={(e) => onLastChange(e.target.value)}
          />
        </label>
      </div>

      <label className="mt-5 block text-[13px] text-muted">
        Username
        <Input
          className="mt-1"
          placeholder="Choose a Username"
          value={username}
          onChange={(e) => onUsernameChange(e.target.value)}
        />
      </label>

      <AuthError message={userNameError || profileError} />

      <p className="my-4 text-center text-xs text-muted">
        creators.app/{username || "username"}
      </p>

      <Button className="w-full" onClick={onSubmit}>
        Continue
      </Button>
    </>
  );
}
