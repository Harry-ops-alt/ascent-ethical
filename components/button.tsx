"use client";
import Link from "next/link";
import { clsx } from "clsx";
import type { MouseEvent, ReactNode } from "react";
import { toast } from "./toaster";

export type BtnProps = {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "white";
  size?: "sm" | "md" | "lg";
  full?: boolean;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  /** Message shown when a button has no real action yet (prototype only). */
  note?: string;
  /** Submits a form elsewhere on the page, by its id. */
  form?: string;
};

export function Button({ children, href, variant = "secondary", size = "md", full, className, onClick, type = "button", disabled, note, form }: BtnProps) {
  const cls = clsx(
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
  const handle = (e: MouseEvent<HTMLButtonElement>) => {
    if (onClick) { onClick(); if (note) toast(note); return; }
    if (type === "submit") return;
    const label = (e.currentTarget.textContent || "This").replace(/[→←]/g, "").trim();
    toast(note || `Prototype: “${label}” will work here in the real app.`, "info");
  };
  return <button type={type} form={form} onClick={handle} className={cls} disabled={disabled}>{children}</button>;
}
