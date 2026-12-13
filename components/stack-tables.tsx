"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Copies each column header onto its cells so phone layouts can label values (see table.stack in globals.css). */
export function StackTables() {
  const path = usePathname();
  useEffect(() => {
    const label = () => document.querySelectorAll<HTMLTableElement>("table.stack").forEach((t) => {
      const heads = Array.from(t.querySelectorAll("thead th")).map((th) => th.textContent?.trim() ?? "");
      t.querySelectorAll("tbody tr").forEach((tr) => Array.from(tr.children).forEach((td, i) => { if (!td.hasAttribute("data-label")) td.setAttribute("data-label", heads[i] ?? ""); }));
    });
    label();
    const mo = new MutationObserver(label);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [path]);
  return null;
}
