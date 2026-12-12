"use client";
import { useState } from "react";
import { Avatar } from "./ui";

export function NoteBox() {
  const [notes, setNotes] = useState<string[]>([]);
  const [v, setV] = useState("");
  return (
    <div className="flex flex-col gap-2.5">
      {notes.map((n, i) => <p key={i} className="rounded-lg bg-warn-bg border border-dashed border-[#D9B44A] px-3 py-2 text-sm"><span className="block text-xs font-semibold text-warn">Internal note · you · just now</span>{n}</p>)}
      <form onSubmit={(e) => { e.preventDefault(); if (v.trim()) { setNotes([...notes, v]); setV(""); } }} className="flex gap-2.5 items-center">
        <Avatar name="Sarah Ahmed" color="#6D5BD0" size={28} />
        <input value={v} onChange={(e) => setV(e.target.value)} aria-label="Add an internal note" placeholder="Add an internal note, @mention a colleague" className="flex-1 h-[38px] rounded-lg border border-line px-3 text-sm" />
      </form>
    </div>
  );
}
