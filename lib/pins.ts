"use client";
import { useEffect, useState } from "react";

const KEY = "ae-pinned-settings";
const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };

/** Settings pages pinned to the menu. Per person and per browser in the prototype; stored per user later. */
export function usePins() {
  const [pins, setPins] = useState<string[]>([]);
  useEffect(() => {
    setPins(read());
    const on = () => setPins(read());
    window.addEventListener("ae-pins", on);
    window.addEventListener("storage", on);
    return () => { window.removeEventListener("ae-pins", on); window.removeEventListener("storage", on); };
  }, []);
  const toggle = (k: string) => {
    const next = read().includes(k) ? read().filter((x) => x !== k) : [...read(), k];
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
    window.dispatchEvent(new Event("ae-pins"));
  };
  return { pins, toggle, isPinned: (k: string) => pins.includes(k) };
}
