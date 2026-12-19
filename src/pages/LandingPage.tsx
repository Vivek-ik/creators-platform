import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] text-[#333333]">
      {/* Header */}
      <header className="h-14 w-full border-b border-gray-100 bg-white">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-5">
          {/* Logo placeholder */}
          <div className="h-5 w-24 bg-[#c4c4c4]" />

          {/* Navigation */}
          <nav className="hidden items-center gap-7 text-xs text-[#777777] sm:flex">
            <a href="#nov-1" className="hover:text-black">
              Nov 1
            </a>
            <a href="#nov-2" className="hover:text-black">
              Nov 2
            </a>
            <a href="#nov-3" className="hover:text-black">
              Nov 3
            </a>
            <a href="#nov-4" className="hover:text-black">
              Nov 4
            </a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-6 text-xs">
            <Link
              to="/auth"
              className="font-medium text-[#222222] hover:text-gray-500"
            >
              Sign In
            </Link>

            <Link
              to="/auth?mode=create"
              className="rounded-md bg-[#202020] px-4 py-2.5 text-white transition hover:bg-black"
            >
              Join as a Creator
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="mx-auto flex w-full flex-col items-center px-5 pb-16 pt-[82px] sm:pt-[82px]">
        <p className="mb-5 text-center text-[10px] font-medium uppercase tracking-[1.3px] text-[#999999]">
          Placeholder eyebrow text
        </p>

        <h1 className="max-w-[650px] text-center text-[34px] font-bold leading-[1.25] tracking-[-1px] text-[#333333] sm:text-[42px]">
          Lo-Fi Dummy Headline Goes
          <br className="hidden sm:block" /> Here
        </h1>

        <p className="mt-5 max-w-[500px] text-center text-[15px] leading-[19px] text-[#858585]">
          Placeholder supporting copy for the dummy landing page. This text
          stands in for real messaging until content is finalized.
        </p>

        {/* CTA buttons */}
        <div className="mt-4 flex items-center gap-3">
          <Link
            to="/auth"
            className="flex h-9 min-w-[109px] items-center justify-center rounded-[4px] bg-[#4a4a4a] px-5 text-xs font-medium text-white transition hover:bg-[#333333]"
          >
            Get Started
          </Link>

          <a
            href="#learn-more"
            className="flex h-9 min-w-[109px] items-center justify-center rounded-[4px] border border-[#c9c9c9] bg-white px-5 text-xs font-medium text-[#555555] transition hover:bg-gray-50"
          >
            Learn More
          </a>
        </div>

        {/* Image placeholder */}
        <div
          id="learn-more"
          className="mt-[18px] flex aspect-[866/398] w-full max-w-[866px] items-center justify-center bg-[#d9d9d9]"
        >
          <span className="text-xs font-normal text-[#999999]">
            IMAGE PLACEHOLDER
          </span>
        </div>
      </main>
    </div>
  );
}
