import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { formatTime } from "../../utils/utils";

type Props = {
  value: string;
  onChange: (value: string) => void;
  inUseTimes?: string[];
  editable?: boolean;
};

const options = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2);
  const minute = i % 2 === 0 ? "00" : "30";
  return `${String(hour).padStart(2, "0")}:${minute}`;
});

export default function TimeDropdown({
  value,
  onChange,
  inUseTimes = [],
  editable = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const wrapperRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = () => {
    if (!open && wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();

      setPosition({
        top: rect.bottom + 5,
        left: Math.min(rect.left, window.innerWidth - 200),
      });
    }

    setOpen((current) => !current);
  };

  useEffect(() => {
    if (!open) return;

    const closeOutside = (event: MouseEvent) => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      if (
        !wrapperRef.current?.contains(target) &&
        !target.closest("[data-time-dropdown]")
      ) {
        setOpen(false);
      }
    };

    const handleScroll = (event: Event) => {
      const target = event.target;

      // Ignore scrolling inside the dropdown options.
      if (target instanceof Element && target.closest("[data-time-dropdown]")) {
        return;
      }

      setOpen(false);
    };

    document.addEventListener("mousedown", closeOutside);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("mousedown", closeOutside);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative min-w-0 flex-1">
      <button
        type="button"
        onClick={toggleDropdown}
        className={`flex h-[32px] w-full min-w-0 items-center justify-between gap-1 rounded-md px-1.5 text-[11px] transition ${
          open
            ? "border border-[#19181d] bg-[#f1f0ee]"
            : "border border-transparent bg-white hover:bg-gray-50"
        }`}
      >
        <span className="whitespace-nowrap font-semibold text-[#252525]">
          {formatTime(value)}
        </span>
        {editable && (
          <ChevronDown
            size={12}
            strokeWidth={1.8}
            className="shrink-0 text-[#777]"
          />
        )}
      </button>

      {open &&
        createPortal(
          <div
            data-time-dropdown
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              zIndex: 9999,
            }}
            className="w-[190px] rounded-xl border border-[#e5e5e5] bg-white p-1.5 shadow-[0_8px_25px_rgba(0,0,0,0.14)]"
          >
            <div className="max-h-[205px] overflow-y-auto">
              {options.map((time) => {
                const selected = value === time;
                const inUse = inUseTimes.includes(time) && !selected;
                return (
                  <button
                    key={time}
                    type="button"
                    disabled={inUse}
                    onClick={() => {
                      onChange(time);
                      setOpen(false);
                    }}
                    className={`flex h-[33px] w-full items-center justify-between rounded-lg px-2.5 text-left text-xs transition ${
                      selected
                        ? "bg-[#f1f0ee] font-semibold text-[#19181d]"
                        : inUse
                          ? "cursor-not-allowed text-[#c4c4c4]"
                          : "text-[#252525] hover:bg-[#f5f5f4]"
                    }`}
                  >
                    <span>{formatTime(time)}</span>

                    {inUse ? (
                      <span className="text-[10px] text-[#b5b5b5]">In use</span>
                    ) : selected ? (
                      <Check size={13} />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-gray-100 px-2 pt-2">
              <p className="text-[10px] leading-[14px] text-gray-400">
                Times already in your hours are greyed out.
              </p>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
