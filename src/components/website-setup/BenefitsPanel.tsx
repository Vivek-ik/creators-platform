import { Image, CreditCard, Link as LinkIcon } from "lucide-react";

const benefits = [
  { icon: Image, label: "Post exclusive content for your subscribers" },
  { icon: CreditCard, label: "Sell memberships & one-off unlocks" },
  { icon: LinkIcon, label: "Replace every other bio link with this one" },
];

export default function BenefitsPanel() {
  return (
    <section className="space-y-5 rounded-2xl border border-[#dedede] bg-white p-6 shadow-sm sm:p-7">
      {benefits.map(({ icon: Icon, label }) => (
        <div
          key={label}
          className="flex items-center gap-3 text-sm text-gray-600"
        >
          <Icon size={18} className="shrink-0 text-gray-700" />
          <span>{label}</span>
        </div>
      ))}
    </section>
  );
}
