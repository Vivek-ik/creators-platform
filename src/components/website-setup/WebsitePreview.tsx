import { Image as ImageIcon, Heart, Bell, Check } from "lucide-react";

type WebsitePreviewProps = {
  color: string;
  font: string;
};

const posts = [
  {
    title: "Sunday market haul + what’s in my studio bag this week",
    time: "1h ago",
  },
  {
    title:
      "Three things I wish someone told me before my first year of teaching yoga",
    time: "2h ago",
  },
  { title: "Studio shoot", time: "5h ago" },
];

function ImagePlaceholder({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center bg-[#d1d1cf] ${className}`}
    >
      <ImageIcon size={17} className="text-[#777]" />
    </div>
  );
}

export default function WebsitePreview({ color, font }: WebsitePreviewProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#dedede] bg-white shadow-lg">
      {/* Browser header */}
      <div className="flex h-10 items-center gap-2 border-b bg-[#f3f2ef] px-4">
        <div className="flex gap-1.5">
          {["#d1d1d1", "#d1d1d1", "#d1d1d1"].map((c, i) => (
            <span
              key={i}
              className="h-2 w-2 rounded-full"
              style={{ background: c }}
            />
          ))}
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-[10px] text-gray-500">
          creators.app/aanya
        </span>
      </div>

      <div
        className="min-h-[620px] p-4 text-[#292929] sm:p-5"
        style={{ fontFamily: font }}
      >
        {/* Site navigation */}
        <div className="flex items-center justify-between border-b pb-3 text-[10px]">
          <div className="flex gap-5">
            <span className="border-b border-current pb-1 font-semibold">
              Home
            </span>
            <span>Exclusive</span>
          </div>
          <div className="flex items-center gap-3">
            <span>Log In</span>
            <span
              className="rounded-md px-3 py-2 text-white"
              style={{ background: color }}
            >
              Join
            </span>
            <Heart size={12} />
          </div>
        </div>

        {/* Website content */}
        <div className="grid grid-cols-12 gap-3 pt-5">
          {/* Profile column */}
          <div className="col-span-4">
            <ImagePlaceholder className="h-40 rounded-xl sm:h-48" />
            <div className="relative -mt-7 flex justify-center">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full border-2 bg-[#e8c6ae] text-sm font-semibold"
                style={{ borderColor: color }}
              >
                M
              </div>
            </div>
            <div className="pt-1 text-center">
              <p className="text-xs font-bold">Maya Chen ✓</p>
              <p className="mt-2 text-[9px] leading-4 text-gray-500">
                Yoga teacher & wellness coach · slow living advocate. Sharing
                what’s helping me build a life that feels good, one mindful step
                at a time.
              </p>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1">
              <button
                className="rounded-md py-2 text-[9px] text-white"
                style={{ background: color }}
              >
                Send Enquiry
              </button>
              <button className="rounded-md border py-2 text-[9px]">
                Connect⌄
              </button>
            </div>
            <div className="mt-3 rounded-lg bg-[#f3f2ef] p-2">
              <p className="mb-2 text-[10px] font-semibold">Highlights</p>
              <div className="grid grid-cols-3 gap-1">
                {["Yoga", "Recipes", "Studio"].map((item) => (
                  <div key={item}>
                    <div className="h-10 rounded bg-[#e5e4e1]" />
                    <p className="mt-1 text-center text-[8px]">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Feed column */}
          <div className="col-span-5">
            <div className="mb-3 flex flex-wrap gap-1 text-[8px]">
              {["All", "Members Only", "Public"].map((item, i) => (
                <span
                  key={item}
                  className="rounded-full px-2 py-1"
                  style={
                    i === 0
                      ? { background: "#292929", color: "white" }
                      : { border: "1px solid #eee" }
                  }
                >
                  {item}
                </span>
              ))}
            </div>
            <p className="mb-2 text-[9px] font-semibold">Recent</p>
            <div className="grid h-40 grid-cols-3 grid-rows-2 gap-0.5 overflow-hidden rounded-lg">
              <ImagePlaceholder className="col-span-2 row-span-2" />
              <ImagePlaceholder />
              <ImagePlaceholder />
            </div>
            {posts.map((post, i) => (
              <div key={post.title} className="border-b py-3">
                <p className="mb-1 text-[8px] text-gray-400">{post.time}</p>
                {i === 2 ? (
                  <div className="grid h-32 grid-cols-2 gap-0.5">
                    <ImagePlaceholder />
                    <div className="grid gap-0.5">
                      <ImagePlaceholder />
                      <ImagePlaceholder />
                    </div>
                  </div>
                ) : null}
                <p className="mt-1 text-[9px] leading-4">{post.title}</p>
              </div>
            ))}
          </div>

          {/* Subscription column */}
          <div className="col-span-3 space-y-3">
            <div
              className="flex h-36 flex-col justify-between rounded-xl p-3 text-white"
              style={{
                background: `linear-gradient(145deg, ${color}, #20172f)`,
              }}
            >
              <span className="w-fit rounded-full bg-white/20 px-2 py-1 text-[7px]">
                ● UPCOMING EVENT
              </span>
              <div>
                <p className="text-[10px] font-semibold">
                  Live Q&A: Building a Slow Morning Routine
                </p>
                <button className="mt-2 rounded bg-white px-2 py-1 text-[8px] text-gray-900">
                  Set Reminder
                </button>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-[9px] font-semibold">
                <span>Subscriptions</span>
                <span>View all ›</span>
              </div>
              {[
                ["Community", "₹199", "Community posts & Lives"],
                ["Inner Circle", "₹599", "Everything + 1:1 access"],
              ].map(([name, price, description]) => (
                <div key={name} className="mb-2 rounded-lg bg-[#f2f1ef] p-2">
                  <p className="text-[9px] font-semibold">{name}</p>
                  <p className="mt-1 text-xs font-bold">
                    {price}
                    <span className="text-[8px] font-normal"> /mo</span>
                  </p>
                  <p className="my-2 text-[8px] text-gray-500">{description}</p>
                  <button
                    className="w-full rounded py-1.5 text-[8px] text-white"
                    style={{ background: color }}
                  >
                    Subscribe
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
