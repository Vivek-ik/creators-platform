import { Globe2, ChevronDown } from "lucide-react";

type Props = {
  zone: string;
  setZone: (value: string) => void;
  breakTime: string;
  setBreakTime: (value: string) => void;
  notice: string;
  setNotice: (value: string) => void;
  bookingWindow: string;
  setBookingWindow: (value: string) => void;
};

export default function BookingSettings(props: Props) {
  const {
    breakTime,
    setBreakTime,
    notice,
    setNotice,
    bookingWindow,
    setBookingWindow,
  } = props;

  const rules = [
    {
      label: "Break between calls",
      value: breakTime,
      set: setBreakTime,
      options: ["No break", "5 min", "10 min", "15 min", "30 min", "60 min"],
    },
    {
      label: "Notice before a booking",
      value: notice,
      set: setNotice,
      options: [
        "1 hour",
        "2 hours",
        "6 hours",
        "12 hours",
        "24 hours",
        "48 hours",
      ],
    },
    {
      label: "Book up to",
      value: bookingWindow,
      set: setBookingWindow,
      options: [
        "7 days ahead",
        "14 days ahead",
        "30 days ahead",
        "60 days ahead",
        "90 days ahead",
      ],
    },
  ];

  return (
    <>
      <section className="rounded-2xl border border-[#dedede] bg-white p-5">
        <h2 className="text-sm font-bold">Booking rules</h2>
        <p className="mt-3 text-xs text-gray-500">
          Recommended settings — most creators keep these.
        </p>

        <div className="mt-4 space-y-4">
          {rules.map((rule) => (
            <div
              key={rule.label}
              className="flex items-center justify-between gap-2"
            >
              <span className="text-[13px] font-medium">{rule.label}</span>
              <div className="relative">
                <select
                  value={rule.value}
                  onChange={(e) => rule.set(e.target.value)}
                  className="h-9 appearance-none rounded-lg bg-[#f4f5f7] pl-3 pr-7 text-[13px] font-medium"
                >
                  {rule.options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
                <ChevronDown
                  size={12}
                  className="pointer-events-none absolute right-2 top-3 text-gray-500"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            setBreakTime("15 min");
            setNotice("24 hours");
            setBookingWindow("30 days ahead");
          }}
          className="mt-5 text-xs font-semibold text-[#373737] hover:underline"
        >
          Reset to recommended
        </button>
      </section>

      <section className="rounded-2xl border border-[#dedede] bg-white p-5">
        <h2 className="text-[15px] font-bold">Barter collaborations</h2>
        <p className="mt-3 text-xs leading-5 text-gray-500">
          Whether brands can offer you a product-exchange deal instead of a paid
          one — based on your Instagram follower count.
        </p>
        <p className="mt-3 text-[13px] font-bold">
          <span className="mr-2 text-sm">●</span>
          Available to you — under 10,000 Instagram followers
        </p>
        <p className="mt-2 text-xs leading-5 text-gray-500">
          AI never takes a barter call, even if your AI agent is on. You'll
          handle those yourself.
        </p>
      </section>
    </>
  );
}
