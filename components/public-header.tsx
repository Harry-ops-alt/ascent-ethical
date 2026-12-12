"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { LogoMark } from "./ui";

const links = [
  { label: "Our promise", href: "/#promise" },
  { label: "How we work", href: "/#how" },
  { label: "Services", href: "/#services" },
  { label: "For partners", href: "/partners/join" },
  { label: "FAQs", href: "/#faqs" },
];

export function BrandLockup({ small }: { small?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Ascent Ethical home">
      <LogoMark size={small ? 28 : 34} />
      <span className="flex flex-col leading-none">
        <span className="font-brand font-extrabold tracking-[-0.02em] text-[19px] text-navy-deep">Ascent</span>
        <span className="text-[10px] font-semibold tracking-[.32em] text-muted mt-0.5">ETHICAL</span>
      </span>
    </Link>
  );
}

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-line">
      <div className="max-w-[1200px] mx-auto flex items-center gap-6 px-5 sm:px-8 h-16">
        <BrandLockup />
        <nav aria-label="Main" className="hidden lg:flex gap-6 ml-6">
          {links.map((l) => <Link key={l.label} href={l.href} className="text-[15px] font-medium text-body hover:text-navy">{l.label}</Link>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/sign-in" className="hidden sm:inline px-3 py-2 text-[15px] font-semibold text-navy">Client login</Link>
          <Link href="/book" className="hidden sm:inline-flex items-center h-11 px-5 rounded bg-navy text-white text-[15px] font-semibold hover:bg-[#120E33]">Book a consultation</Link>
          <button aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="lg:hidden size-11 flex items-center justify-center"><Menu className="size-6" /></button>
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col">
          <div className="flex items-center justify-between px-5 h-16 border-b border-line"><BrandLockup small /><button aria-label="Close menu" onClick={() => setOpen(false)} className="size-11 flex items-center justify-center"><X className="size-6" /></button></div>
          <nav aria-label="Main" className="flex flex-col px-5">
            {links.map((l) => <Link key={l.label} href={l.href} onClick={() => setOpen(false)} className="flex justify-between py-[18px] border-b border-line text-xl font-semibold">{l.label}<span className="text-faint">›</span></Link>)}
          </nav>
          <div className="mt-auto p-5 flex flex-col gap-2.5 border-t border-line">
            <Link href="/book" className="flex items-center justify-center h-[52px] rounded-xl bg-navy text-white font-semibold">Book a free consultation</Link>
            <Link href="/sign-in" className="flex items-center justify-center h-[50px] rounded-xl border border-line font-semibold">Client login</Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-3"><BrandLockup small /><p className="text-sm text-muted">We stay with you until your charity is registered.</p></div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-2.5 text-sm md:col-span-2">
          {[["Our promise", "/#promise"], ["Privacy notice", "#"], ["Services", "/#services"], ["Terms of service", "#"], ["For partners", "/partners/join"], ["Cookie settings", "#"], ["Contact", "/#contact"], ["Complaints", "#"]].map(([l, h]) => <Link key={l} href={h} className="text-muted hover:text-navy">{l}</Link>)}
        </nav>
      </div>
      <p className="max-w-[1200px] mx-auto px-5 sm:px-8 pb-8 text-xs text-faint">© 2026 [COMPANY NAME] Ltd · Registered in England and Wales, no. [COMPANY NUMBER] · ICO registration [ICO NUMBER] · [EMAIL] · [PHONE]</p>
    </footer>
  );
}
