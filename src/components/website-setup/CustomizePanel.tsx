type CustomizePanelProps = {
  color: string;
  setColor: (color: string) => void;
  font: string;
  setFont: (font: string) => void;
};

const colors = [
  { name: "Purple", value: "#5929f5" },
  { name: "Charcoal", value: "#111111" },
  { name: "Orange", value: "#f4510b" },
  { name: "Red", value: "#e52c25" },
];

const fonts = [
  { name: "Geist", value: "Geist, Arial, sans-serif" },
  { name: "Figtree", value: "Figtree, Arial, sans-serif" },
  { name: "DM Sans", value: "'DM Sans', Arial, sans-serif" },
  { name: "Urbanist", value: "Urbanist, Arial, sans-serif" },
];

export default function CustomizePanel({
  color,
  setColor,
  font,
  setFont,
}: CustomizePanelProps) {
  return (
    <section className="rounded-2xl border border-[#dedede] bg-white p-6 shadow-sm sm:p-7">
      <h2 className="text-xl font-bold text-[#303039]">Make it yours</h2>
      <p className="mt-4 text-sm text-gray-500">
        Pick a look for your site. You can change this anytime.
      </p>

      <div className="mt-6">
        <p className="mb-4 text-sm font-medium text-gray-700">Color</p>
        <div className="flex flex-wrap gap-5">
          {colors.map((item) => (
            <button
              type="button"
              key={item.name}
              onClick={() => setColor(item.value)}
              className="flex flex-col items-center gap-2"
              aria-label={`Choose ${item.name}`}
              aria-pressed={color === item.value}
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full ${
                  color === item.value ? "ring-2 ring-offset-2" : ""
                }`}
                style={{
                  backgroundColor: item.value,
                  outlineColor: item.value,
                  ...(color === item.value
                    ? { boxShadow: `0 0 0 2px ${item.value}` }
                    : {}),
                }}
              >
                {color === item.value && (
                  <span className="h-2 w-2 rounded-full bg-white" />
                )}
              </span>
              <span className="text-xs text-gray-500">{item.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-7">
        <p className="mb-4 text-sm font-medium text-gray-700">Font</p>
        <div className="space-y-2">
          {fonts.map((item) => (
            <button
              type="button"
              key={item.name}
              onClick={() => setFont(item.value)}
              className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${
                font === item.value
                  ? "border-gray-900 bg-[#f8f7f4]"
                  : "border-[#e5e5e5] bg-[#f1f0ee] hover:border-gray-400"
              }`}
              style={{ fontFamily: item.value }}
              aria-pressed={font === item.value}
            >
              <span className="text-lg">Aa</span>
              <span className="text-sm">{item.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
