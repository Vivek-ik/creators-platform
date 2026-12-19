import { Video } from "lucide-react";
import type { Booking } from "../../utils/BookingsUtils";
import { formatTime } from "../../utils/bookingHelpers";

export function JoinButton({
  booking,
  live = false,
  now = Date.now(),
}: {
  booking: Booking;
  live?: boolean;
  now?: number;
}) {
  const start = new Date(booking.startAt).getTime();
  const opensAt = start - 10 * 60_000;
  const canJoin = now >= opensAt;

  const handleJoin = () => {
    if (!canJoin) return;

    if (!booking.meetingUrl) {
      window.alert("The meeting link is not available yet.");
      return;
    }

    window.open(booking.meetingUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      type="button"
      disabled={!canJoin && !live}
      onClick={handleJoin}
      className={`rounded-lg px-3 py-2 text-[13px] font-semibold w-full mt-[14px] ${
        live
          ? "bg-[#2E2D34] text-white hover:bg-[#c83e3e]"
          : canJoin
            ? "bg-[#2E2D34] text-white hover:bg-black"
            : "cursor-not-allowed bg-[#2E2D34] text-[#C8C7D0]"
      }`}
    >
      <Video size={12} className="mr-1 inline" />
      {live
        ? "Join now"
        : canJoin
          ? "Join"
          : `Opens at ${formatTime(new Date(opensAt))}`}
    </button>
  );
}
