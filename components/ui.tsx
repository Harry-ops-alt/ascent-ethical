import Link from "next/link";
import { clsx } from "clsx";
import type { ReactNode } from "react";
import { Check } from "lucide-react";

export const cx = clsx;

/* ---------- Buttons ---------- */
type BtnProps = {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "white";
  size?: "sm" | "md" | "lg";
  full?: boolean;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
};
export function Button({ children, href, variant = "secondary", size = "md", full, className, onClick, type = "button", disabled }: BtnProps) {
  const cls = cx(
    "inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors select-none",
    size === "sm" && "h-8 px-3 text-[13px] rounded-lg",
    size === "md" && "h-10 px-4 text-sm rounded-[10px]",
    size === "lg" && "h-12 px-5 text-base rounded-xl",
    variant === "primary" && "bg-navy text-white hover:bg-[#120E33]",
    variant === "secondary" && "bg-white text-ink border border-line shadow-card hover:bg-soft",
    variant === "ghost" && "text-navy hover:bg-tint",
    variant === "danger" && "bg-white text-bad border border-line hover:bg-bad-bg",
    variant === "white" && "bg-white text-navy hover:bg-tint",
    full && "w-full",
    disabled && "opacity-50 pointer-events-none",
    className,
  );
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button type={type} onClick={onClick} className={cls} disabled={disabled}>{children}</button>;
}

/* ---------- Cards ---------- */
export function Card({ children, className, pad = true }: { children: ReactNode; className?: string; pad?: boolean }) {
  return <section className={cx("bg-white border border-line rounded-card shadow-card overflow-hidden", pad && "p-5", className)}>{children}</section>;
}
export function Panel({ title, action, actionHref, children, bodyClass, sub }: { title: ReactNode; action?: ReactNode; actionHref?: string; children: ReactNode; bodyClass?: string; sub?: ReactNode }) {
  return (
    <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-line">
        <div>
          <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
          {sub && <p className="text-[13px] text-muted">{sub}</p>}
        </div>
        {action && (actionHref ? <Link href={actionHref} className="text-[13px] font-semibold text-navy">{action}</Link> : <span className="text-[13px] font-semibold text-navy">{action}</span>)}
      </div>
      <div className={cx("p-5 flex flex-col gap-3.5", bodyClass)}>{children}</div>
    </section>
  );
}

/* ---------- Chips ---------- */
export type Tone = "ok" | "warn" | "bad" | "info" | "mute" | "navy" | "coral";
const toneCls: Record<Tone, string> = {
  ok: "bg-ok-bg text-ok",
  warn: "bg-warn-bg text-warn",
  bad: "bg-bad-bg text-bad",
  info: "bg-info-bg text-info",
  mute: "bg-soft text-muted",
  navy: "bg-navy text-white",
  coral: "bg-coral-bg text-coral-ink",
};
export function Chip({ children, tone = "mute", dot, className }: { children: ReactNode; tone?: Tone; dot?: boolean; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold leading-[18px] whitespace-nowrap", toneCls[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

/* ---------- Avatar ---------- */
export function initials(name: string) {
  return name.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}
export function Avatar({ name, color = "#1E1850", size = 28, square }: { name: string; color?: string; size?: number; square?: boolean }) {
  return (
    <span aria-hidden className={cx("inline-flex items-center justify-center text-white font-semibold flex-none", square ? "rounded-[28%]" : "rounded-full")}
      style={{ width: size, height: size, background: color, fontSize: Math.max(10, Math.round(size / 2.6)) }}>
      {initials(name)}
    </span>
  );
}

/* ---------- Progress ---------- */
export function Bar({ value, color = "#1E1850", h = 6, track = "#EEF0F4", label }: { value: number; color?: string; h?: number; track?: string; label?: string }) {
  return (
    <span role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="block w-full overflow-hidden" style={{ height: h, borderRadius: h, background: track }}>
      <span className="block h-full" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color, borderRadius: h }} />
    </span>
  );
}

/* ---------- Ticks and status dots ---------- */
export function Tick({ size = 18 }: { size?: number }) {
  return (
    <span aria-hidden className="inline-flex items-center justify-center rounded-full bg-ok flex-none mt-0.5" style={{ width: size, height: size }}>
      <Check className="text-white" strokeWidth={3.2} style={{ width: size * 0.58, height: size * 0.58 }} />
    </span>
  );
}
export function OpenDot({ size = 18 }: { size?: number }) {
  return <span aria-hidden className="inline-block rounded-full border-2 border-line-strong flex-none" style={{ width: size, height: size }} />;
}
export function TickList({ items, className }: { items: ReactNode[]; className?: string }) {
  return (
    <ul className={cx("flex flex-col gap-2.5", className)}>
      {items.map((t, i) => (
        <li key={i} className="flex gap-2.5 text-[15px]"><Tick />{<span>{t}</span>}</li>
      ))}
    </ul>
  );
}

/* ---------- Stepper ---------- */
export function Stepper({ steps, current, subs }: { steps: string[]; current: number; subs?: (string | undefined)[] }) {
  return (
    <ol aria-label="Progress" className="flex">
      {steps.map((s, i) => {
        const done = i < current, on = i === current;
        return (
          <li key={s} className="flex-1 relative flex flex-col items-center gap-2 text-center" aria-current={on ? "step" : undefined}>
            {i < steps.length - 1 && <span className={cx("absolute top-[11px] h-0.5", done ? "bg-ok" : "bg-line")} style={{ left: "calc(50% + 15px)", right: "calc(-50% + 15px)" }} />}
            {done ? (
              <span className="size-[22px] rounded-full bg-ok flex items-center justify-center"><Check className="size-3 text-white" strokeWidth={3} /></span>
            ) : on ? (
              <span className="size-[22px] rounded-full bg-white border-2 border-navy shadow-[0_0_0_4px_rgba(30,24,80,.12)] flex items-center justify-center"><span className="size-2 rounded-full bg-navy" /></span>
            ) : (
              <span className="size-[22px] rounded-full border-2 border-[#D4D7E0] bg-white" />
            )}
            <span className={cx("text-[13px]", on ? "font-semibold text-ink" : done ? "font-medium text-ink" : "font-medium text-faint")}>{s}</span>
            {subs?.[i] && <span className={cx("text-xs tabular", on ? "text-navy" : "text-faint")}>{subs[i]}</span>}
          </li>
        );
      })}
    </ol>
  );
}
export function SegmentBar({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol aria-label="Form progress" className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}>
      {steps.map((s, i) => (
        <li key={s} className="flex flex-col gap-1.5">
          <span className={cx("h-1 rounded", i < current ? "bg-ok" : i === current ? "bg-navy" : "bg-line")} />
          <span className={cx("text-xs hidden sm:block", i === current ? "font-semibold text-ink" : i < current ? "text-ink" : "text-faint")}>{i + 1}. {s}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Link tabs ---------- */
export function LinkTabs({ tabs, current }: { tabs: { label: string; href: string; count?: string | number }[]; current: string }) {
  return (
    <nav aria-label="Sections" className="flex gap-5 border-b border-line overflow-x-auto">
      {tabs.map((t) => {
        const on = t.href === current;
        return (
          <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined}
            className={cx("py-2.5 -mb-px text-sm whitespace-nowrap", on ? "border-b-2 border-navy text-navy font-semibold" : "text-muted font-medium hover:text-ink")}>
            {t.label}{t.count !== undefined && t.count !== "" && <span className="ml-1 text-xs text-faint">{t.count}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

/* ---------- Page heading ---------- */
export function PageHead({ title, sub, actions, eyebrow }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-[13px] text-faint">{eyebrow}</p>}
        <h1 className="text-[26px] leading-[34px] sm:text-[30px] sm:leading-[38px] font-semibold tracking-[-0.02em] text-ink">{title}</h1>
        {sub && <p className="mt-1 text-[15px] text-muted">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-faint">
      {items.map((c, i) => (
        <span key={i}>
          {i > 0 && <span aria-hidden className="mx-1">/</span>}
          {c.href ? <Link href={c.href} className="text-muted hover:text-ink">{c.label}</Link> : <span className="text-ink">{c.label}</span>}
        </span>
      ))}
    </nav>
  );
}

/* ---------- Key value ---------- */
export function KeyValue({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
      {rows.map(([k, v], i) => (
        <div key={i} className="contents"><dt className="text-muted">{k}</dt><dd className="text-right font-medium text-ink tabular">{v}</dd></div>
      ))}
    </dl>
  );
}

/* ---------- Stat strip ---------- */
export function StatStrip({ items }: { items: { label: string; value: ReactNode; sub?: ReactNode; tone?: string }[] }) {
  return (
    <section className="bg-white border border-line rounded-card shadow-card grid grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
      {items.map((s, i) => (
        <div key={i} className={cx("px-5 py-4 flex flex-col gap-0.5 border-line", i > 0 && "lg:border-l", i % 2 === 1 && "border-l", i >= 2 && "border-t lg:border-t-0")}>
          <span className="text-[13px] text-muted">{s.label}</span>
          <span className="text-2xl font-semibold tracking-[-0.02em] tabular" style={{ color: s.tone ?? "#1B1D2A" }}>{s.value}</span>
          {s.sub && <span className="text-xs text-faint">{s.sub}</span>}
        </div>
      ))}
    </section>
  );
}

/* ---------- Form fields ---------- */
export function Field({ label, help, children }: { label: ReactNode; help?: ReactNode; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-ink">{label}</span>
      {children}
      {help && <span className="text-xs text-faint">{help}</span>}
    </label>
  );
}
export const inputCls = "h-11 w-full rounded-[10px] border border-line bg-white px-3 text-[15px] shadow-card outline-none focus:border-navy focus:ring-2 focus:ring-navy/15";
export const textareaCls = "w-full rounded-[10px] border border-line bg-white px-3 py-2.5 text-[15px] leading-6 shadow-card outline-none focus:border-navy focus:ring-2 focus:ring-navy/15";
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(inputCls, props.className)} />;
}
export function Select({ options, defaultValue, className, ...rest }: { options: string[]; defaultValue?: string; className?: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select defaultValue={defaultValue} {...rest} className={cx(inputCls, "pr-8", className)}>{options.map((o) => <option key={o}>{o}</option>)}</select>;
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx(textareaCls, props.className)} />;
}

/* ---------- Empty state ---------- */
export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center gap-2.5 p-7">
      {icon && <span className="text-faint">{icon}</span>}
      <p className="font-semibold">{title}</p>
      {text && <p className="text-[15px] text-muted max-w-xs">{text}</p>}
      {action}
    </div>
  );
}

/* ---------- Alerts ---------- */
export function Alert({ tone = "warn", title, children, action }: { tone?: "warn" | "bad" | "ok" | "info"; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  const c = { warn: "bg-[#FFFBEF] border-warn-line", bad: "bg-bad-bg border-[#F4C7C2]", ok: "bg-ok-bg border-[#BFE3CF]", info: "bg-tint-2 border-lilac" }[tone];
  return (
    <section role={tone === "bad" ? "alert" : undefined} className={cx("rounded-card border p-4 flex flex-wrap gap-4 items-center", c)}>
      <div className="flex-1 min-w-[220px]"><p className="font-semibold">{title}</p>{children && <div className="text-sm text-muted">{children}</div>}</div>
      {action}
    </section>
  );
}

/* ---------- Simple table ---------- */
export function Th({ children, right }: { children?: ReactNode; right?: boolean }) {
  return <th scope="col" className={cx("px-4 py-2.5 text-xs font-semibold uppercase tracking-[.04em] text-muted whitespace-nowrap", right ? "text-right" : "text-left")}>{children}</th>;
}
export function Td({ children, right, className }: { children?: ReactNode; right?: boolean; className?: string }) {
  return <td className={cx("px-4 py-3 border-t border-line align-middle", right && "text-right tabular", className)}>{children}</td>;
}

/* ---------- Brand ---------- */
export function LogoMark({ size = 30, reverse }: { size?: number; reverse?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="flex-none">
      <rect width="64" height="64" rx="14" fill={reverse ? "#FFFFFF" : "#231B5C"} />
      <path d="M14 50 L32 16 L50 50" fill="none" stroke={reverse ? "#231B5C" : "#FFFFFF"} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M23 37 L29 43 L40 31" fill="none" stroke="#EE6A4C" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
export function Wordmark({ sub, className }: { sub?: string; className?: string }) {
  return (
    <span className={cx("flex flex-col leading-[17px]", className)}>
      <span className="font-brand font-extrabold tracking-[-0.02em] text-[15px] text-ink">Ascent <span className="font-medium text-muted">Ethical</span></span>
      {sub && <span className="text-xs text-faint">{sub}</span>}
    </span>
  );
}
