"use client";
import { useEffect, useState } from "react";
import { Check, Info, X } from "lucide-react";

type Tone = "ok" | "info";
type T = { id: number; msg: string; tone: Tone };

/** Show a small confirmation at the bottom of the screen. */
export function toast(msg: string, tone: Tone = "ok") {
  window.dispatchEvent(new CustomEvent("ae-toast", { detail: { msg, tone } }));
}

export function Toaster() {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    const on = (e: Event) => {
      const { msg, tone } = (e as CustomEvent).detail as { msg: string; tone: Tone };
      const id = Date.now() + Math.random();
      setItems((x) => [...x.slice(-2), { id, msg, tone }]);
      setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 3800);
    };
    window.addEventListener("ae-toast", on);
    // Prototype only: any plain button with no action yet says so, instead of doing nothing.
    const props = (el: Element) => { const k = Object.keys(el).find((x) => x.startsWith("__reactProps")); return k ? (el as unknown as Record<string, { onClick?: unknown }>)[k] : undefined; };
    const click = (e: MouseEvent) => {
      const b = (e.target as Element | null)?.closest?.("button");
      if (!b || b.disabled || b.getAttribute("type") === "submit" || b.closest("form")) return;
      let el: Element | null = b;
      for (let i = 0; el && i < 4; i++, el = el.parentElement) if (props(el)?.onClick) return;
      const label = (b.getAttribute("aria-label") || b.textContent || "This").replace(/[→←↗]/g, "").trim();
      toast(`Prototype: “${label}” will work here in the real app.`, "info");
    };
    document.addEventListener("click", click);
    return () => { window.removeEventListener("ae-toast", on); document.removeEventListener("click", click); };
  }, []);
  return (
    <div aria-live="polite" className="fixed left-1/2 -translate-x-1/2 bottom-[88px] lg:bottom-6 z-[90] flex flex-col items-center gap-2 pointer-events-none print:hidden w-[min(92vw,440px)]">
      {items.map((t) => (
        <div key={t.id} role="status" className="pointer-events-auto w-full flex items-start gap-2.5 rounded-xl bg-ink text-white text-sm px-4 py-3 shadow-[0_12px_32px_rgba(16,24,40,.28)]">
          <span className={t.tone === "ok" ? "mt-0.5 size-4 shrink-0 rounded-full bg-ok flex items-center justify-center" : "mt-0.5 shrink-0"}>
            {t.tone === "ok" ? <Check className="size-2.5" strokeWidth={3} /> : <Info className="size-4 text-lilac" />}
          </span>
          <span className="flex-1">{t.msg}</span>
          <button aria-label="Dismiss" onClick={() => setItems((x) => x.filter((y) => y.id !== t.id))} className="text-white/60 hover:text-white"><X className="size-4" /></button>
        </div>
      ))}
    </div>
  );
}
