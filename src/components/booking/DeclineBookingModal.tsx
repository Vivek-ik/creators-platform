import { useState } from "react";
import { CreditCard, X } from "lucide-react";
import type { Booking } from "../../utils/BookingsUtils";

const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export function DeclineBookingModal({
  booking,
  onClose,
  onConfirm,
}: {
  booking: Booking;
  onClose: () => void;
  onConfirm: (reason: string, message: string, sendLink: boolean) => void;
}) {
  const [reason, setReason] = useState("I'm not available then");
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);

  const reasons = [
    "I'm not available then",
    "Not something I offer",
    "Fully booked this week",
    "Other",
  ];

  const date = new Date(booking.startAt);

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[560px] overflow-hidden rounded-[20px] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between px-7 pt-7">
          <div>
            <h2 className="text-[20px] font-bold text-[#191919]">
              Decline {booking.customerName.split(" ")[0]}'s request?
            </h2>

            <p className="mt-1 text-[12px] text-[#777]">
              {date.toLocaleDateString("en-IN", {
                weekday: "short",
                month: "short",
                day: "numeric",
                timeZone: "Asia/Kolkata",
              })}
              {" · "}
              {date.toLocaleTimeString("en-IN", {
                hour: "numeric",
                minute: "2-digit",
                timeZone: "Asia/Kolkata",
              })}
              {" · "}
              {booking.type} · {booking.duration} min · {money(booking.price)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-[#777] hover:bg-gray-100"
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>

        <div className="space-y-5 px-7 py-5">
          {/* Reasons */}
          <section>
            <p className="mb-3 text-[13px] font-semibold text-[#333]">Reason</p>

            <div className="flex flex-wrap gap-2">
              {reasons.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setReason(item)}
                  className={`rounded-full border px-3 py-2 text-[12px] font-medium transition ${
                    reason === item
                      ? "border-[#19181d] bg-[#19181d] text-white"
                      : "border-[#dedede] bg-white text-[#333] hover:bg-gray-50"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          {/* Message */}
          <section>
            <label className="mb-2 block text-[13px] font-semibold text-[#333]">
              Message for {booking.customerName.split(" ")[0]}{" "}
              <span className="font-normal text-[#5F5F69]">(optional)</span>
            </label>

            <p className="mb-2 text-[11px] text-[#5F5F69]">
              {booking.customerName.split(" ")[0]} will see this. A short note
              on why helps.
            </p>
            <div className="relative">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 300))}
                maxLength={300}
                rows={3}
                placeholder='e.g. "So sorry, I’m travelling that day — would love to chat another time!"'
                className="w-full resize-none rounded-xl border border-[#222] px-3 py-3 pb-8 text-[14px] outline-none placeholder:text-[#aaa] focus:ring-2 focus:ring-black/10"
              />

              <p className="pointer-events-none absolute bottom-3 right-4 text-[10px] text-[#5F5F69]">
                {message.length} / 300
              </p>
            </div>
          </section>

          {/* Send booking link */}
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={sendLink}
              onChange={(e) => setSendLink(e.target.checked)}
              className="mt-0.5 h-[18px] w-[18px] accent-[#19181d]"
            />

            <span>
              <span className="block text-[14px] font-medium">
                Send my booking link so {booking.customerName.split(" ")[0]} can
                pick another time
              </span>
              <span className="mt-1 block text-[12px] text-[#5F5F69]">
                They’ll see your open times for the next 30 days.
              </span>
            </span>
          </label>

          {/* Refund information */}
          <div className="flex items-center gap-2 rounded-xl bg-[#F3F4F7] px-3 py-3">
            <CreditCard size={14} className="shrink-0 text-[#5F5F69]" />

            <span className="text-[12px] text-[#333]">
              {money(booking.price)} will be refunded automatically. The slot
              opens up for others.
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 px-7 pb-7">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-xl border border-[#dedede] px-5 text-[13px] font-semibold text-[#333] hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => onConfirm(reason, message.trim(), sendLink)}
            className="h-11 rounded-xl bg-[#d94b4b] px-5 text-[13px] font-semibold text-white transition hover:bg-[#c83e3e]"
          >
            Decline request
          </button>
        </div>
      </div>
    </div>
  );
}
