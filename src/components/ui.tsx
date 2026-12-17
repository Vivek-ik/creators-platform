import { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { LoaderCircle, X } from "lucide-react";

export function Button({children,variant="primary",className="",...props}:{children:ReactNode;variant?:"primary"|"secondary"|"ghost"|"danger";className?:string}&ButtonHTMLAttributes<HTMLButtonElement>) {
  const styles={primary:"bg-ink text-white hover:bg-[#303036]",secondary:"border border-line bg-white text-ink hover:bg-gray-50",ghost:"text-muted hover:bg-gray-100",danger:"bg-red-600 text-white hover:bg-red-700"};
  return <button className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles[variant]} ${className}`} {...props}>{children}</button>;
}
export function Input(props:InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none placeholder:text-gray-400 focus:border-brand focus:ring-2 focus:ring-brand/10 ${props.className||""}`}/>;
}
export function Badge({status}:{status:string}) {
  const map:Record<string,string>={Confirmed:"bg-emerald-50 text-emerald-700",Pending:"bg-amber-50 text-amber-700",Completed:"bg-slate-100 text-slate-600",Cancelled:"bg-rose-50 text-rose-700",Active:"bg-emerald-50 text-emerald-700",Inactive:"bg-gray-100 text-gray-500"};
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${map[status]||"bg-gray-100 text-gray-600"}`}><span className="mr-1.5 mt-1 h-1.5 w-1.5 rounded-full bg-current"/>{status}</span>;
}
export function Modal({title,subtitle,children,onClose,footer}:{title:string;subtitle?:string;children:ReactNode;onClose:()=>void;footer?:ReactNode}) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
    <section className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
      <header className="flex items-start justify-between border-b border-line px-6 py-5"><div><h2 className="text-lg font-semibold">{title}</h2>{subtitle&&<p className="mt-1 text-sm text-muted">{subtitle}</p>}</div><button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-gray-100"><X size={18}/></button></header>
      <div className="max-h-[70vh] overflow-y-auto px-6 py-5">{children}</div>
      {footer&&<footer className="flex justify-end gap-2 border-t border-line bg-gray-50/70 px-6 py-4">{footer}</footer>}
    </section>
  </div>;
}
export function Field({label,children,hint,error}:{label:string;children:ReactNode;hint?:string;error?:string}) {
  return <label className="block space-y-1.5"><span className="text-sm font-medium text-gray-700">{label}</span>{children}{error?<span className="block text-xs text-red-600">{error}</span>:hint?<span className="block text-xs text-muted">{hint}</span>:null}</label>;
}
export function LoadingButton({loading,children,...props}:{loading?:boolean;children:ReactNode}&ButtonHTMLAttributes<HTMLButtonElement>) {
  return <Button {...props} disabled={loading||props.disabled}>{loading&&<LoaderCircle className="animate-spin" size={16}/>}{children}</Button>;
}