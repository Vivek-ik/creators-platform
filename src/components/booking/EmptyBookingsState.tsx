import { useNavigate } from "react-router-dom";
import { CalendarDays, ArrowUpRight, Handshake } from "lucide-react";

export function EmptyBookingsState() {
  const navigate = useNavigate();
  const startSetup = () => navigate("/dashboard/availability");

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-[28px] font-bold tracking-tight text-[#191919]">
          Bookings
        </h1>

        <p className="mt-0.5 text-sm text-[#777]">
          Get booked for 1:1 calls by fans and brands.
        </p>
      </header>

      <section className="relative min-h-[400px] overflow-hidden rounded-[24px] bg-[#19181d] px-7 py-10 text-white sm:px-10 sm:py-12 lg:flex lg:items-center">
        <div className="pointer-events-none absolute -right-10 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full border border-white/[0.08]" />

        <div className="pointer-events-none absolute right-[35px] top-1/2 h-[330px] w-[330px] -translate-y-1/2 rounded-full border border-white/[0.08]" />

        <div className="pointer-events-none absolute right-[85px] top-1/2 h-[230px] w-[230px] -translate-y-1/2 rounded-full border border-white/[0.08]" />

        <div className="relative z-10 max-w-[590px]">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#b8b6c0]">
            BOOKINGS · 1:1 CALLS
          </p>

          <h2 className="mt-5 text-[32px] font-semibold leading-[1.2] tracking-tight sm:text-[38px]">
            Get paid for your time,
            <br className="hidden sm:block" /> and let brands come to you
          </h2>

          <p className="mt-5 max-w-[540px] text-[15px] leading-6 text-[#c5c3cb]">
            Fans book paid video or voice calls with you. Brands book calls to
            talk collabs. You set the hours and prices — and approve every
            request.
          </p>

          <button
            onClick={startSetup}
            className="mt-5 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#19181d] hover:bg-gray-100"
          >
            Set up bookings
            <ArrowUpRight size={16} />
          </button>

          <p className="mt-4 text-xs text-[#92909b]">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>

        <div className="relative z-10 mt-12 flex min-h-[180px] flex-1 items-center justify-center lg:mt-0 lg:min-h-[300px]">
          <div className="w-full max-w-[280px]">
            <div className="rotate-[3deg] rounded-2xl bg-white p-4 text-[#202024] shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <div className="grid h-7 w-7 place-items-center rounded-full bg-[#f2f2f4] text-[10px] font-semibold">
                    P
                  </div>

                  <div>
                    <p className="text-[13px] font-semibold">Priya Sharma</p>
                    <p className="mt-0.5 text-[12px] text-[#5F5F69]">
                      Video · 30 min · Thu 4:00 PM
                    </p>
                  </div>
                </div>

                <p className="text-[13px] font-bold">₹1,500</p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-gray-200 py-2 text-center text-xs font-semibold">
                  Decline
                </div>

                <div className="rounded-lg bg-[#19181d] py-2 text-center text-xs font-semibold text-white">
                  Accept
                </div>
              </div>
            </div>

            <div className="ml-auto mt-7 flex w-fit items-center gap-2 rounded-full bg-white px-3 py-2 text-[10px] font-semibold text-[#25252a] shadow-lg">
              <Handshake size={13} />
              Nike wants a collab call
            </div>
          </div>
        </div>
      </section>

      {/* Getting started */}
      <section className="overflow-hidden rounded-[20px] border border-[#dedede] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e5e5] px-7 py-5">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#777]">
            GET STARTED · 2 STEPS + 2 OPTIONAL
          </p>

          <span className="text-xs text-gray-600">0 of 2 done</span>
        </div>

        <div className="grid divide-y divide-[#e5e5e5] md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="p-7">
            <div className="mb-3 grid h-8 w-8 place-items-center rounded-lg bg-[#f4f5f7] text-sm font-semibold">
              1
            </div>

            <h3 className="text-base font-bold">Set your hours & prices</h3>

            <p className="mt-2 text-sm leading-6 text-[#777]">
              Pick when people can book you and what each call costs — all on
              one page.
            </p>

            <button
              onClick={startSetup}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#19181d] px-4 py-2.5 text-xs font-semibold text-white"
            >
              <CalendarDays size={13} />
              Set hours & prices
            </button>
          </div>

          <div className="p-7">
            <div className="mb-3 grid h-8 w-8 place-items-center rounded-lg bg-[#f4f5f7] text-sm font-semibold">
              2
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold">Let AI take brand calls</h3>

              <span className="rounded-full bg-[#f3f3f5] px-2.5 py-1 text-[10px] text-gray-600">
                Optional
              </span>
            </div>

            <p className="mt-2 text-sm leading-6 text-[#777]">
              Your AI agent talks in your voice, finds out budget and timeline,
              and sends you a summary.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
