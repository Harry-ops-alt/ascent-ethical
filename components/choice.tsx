"use client";
import { useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cx } from "./ui";

export function ChoiceTiles({ options, multi, initial = [], cols = 2, onChange }: { options: { label: string; sub?: string }[]; multi?: boolean; initial?: string[]; cols?: 2 | 3 | 4; onChange?: (sel: string[]) => void }) {
  const [sel, setSel] = useState<string[]>(initial);
  const toggle = (l: string) => {
    const next = multi ? (sel.includes(l) ? sel.filter((x) => x !== l) : [...sel, l]) : [l];
    setSel(next);
    onChange?.(next);
  };
  return (
    <div role={multi ? "group" : "radiogroup"} className={cx("grid gap-2.5", cols === 4 ? "grid-cols-2 lg:grid-cols-4" : cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
      {options.map((o) => {
        const on = sel.includes(o.label);
        return (
          <button type="button" key={o.label} role={multi ? "checkbox" : "radio"} aria-checked={on} onClick={() => toggle(o.label)}
            className={cx("flex gap-3 items-start text-left p-3.5 rounded-xl", on ? "border-[1.5px] border-navy bg-tint-2" : "border border-line bg-white hover:bg-soft")}>
            {multi ? (
              <span className={cx("size-5 rounded-md flex-none flex items-center justify-center mt-0.5", on ? "bg-navy" : "border-[1.5px] border-line-strong")}>{on && <Check className="size-3 text-white" strokeWidth={3} />}</span>
            ) : (
              <span className={cx("size-5 rounded-full flex-none mt-0.5", on ? "border-[6px] border-navy" : "border-[1.5px] border-line-strong")} />
            )}
            <span><span className="block font-semibold text-[15px]">{o.label}</span>{o.sub && <span className="text-[13px] text-muted">{o.sub}</span>}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Toggle({ initial = false, label, onChange, name, disabled }: { initial?: boolean; label: string; onChange?: (on: boolean) => void; name?: string; disabled?: boolean }) {
  const [on, setOn] = useState(initial);
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} data-toggle={name} disabled={disabled} onClick={() => { setOn(!on); onChange?.(!on); }} className={cx("relative w-10 h-6 rounded-full flex-none transition-colors", on ? "bg-navy" : "bg-[#D4D7E0]")}>
      <span className={cx("absolute top-[3px] size-[18px] rounded-full bg-white shadow transition-all", on ? "left-[19px]" : "left-[3px]")} />
    </button>
  );
}

export function Modal({ open, onClose, title, sub, children, footer, width = 560 }: { open: boolean; onClose: () => void; title: string; sub?: string; children: ReactNode; footer?: ReactNode; width?: number }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-ink/45 flex items-start justify-center p-4 pt-10 sm:pt-16 overflow-y-auto" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full bg-white rounded-2xl shadow-pop overflow-hidden" style={{ maxWidth: width }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-line">
          <div><h2 className="text-xl font-semibold">{title}</h2>{sub && <p className="text-sm text-muted">{sub}</p>}</div>
          <button aria-label="Close" onClick={onClose} className="size-9 rounded-lg text-2xl text-muted hover:bg-soft">×</button>
        </div>
        <div className="p-5 flex flex-col gap-4">{children}</div>
        {footer && <div className="px-5 py-4 border-t border-line bg-[#FAFAFC] flex flex-wrap justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}
