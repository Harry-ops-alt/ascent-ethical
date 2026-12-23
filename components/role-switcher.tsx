"use client";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Users, X } from "lucide-react";
import { roles, people } from "@/lib/data";
import { useRole, clientStages } from "@/lib/role";
import { Avatar, cx } from "./ui";

const home = { admin: "/admin", portal: "/portal", partner: "/partner" } as const;

export function RoleSwitcher() {
  const { role, setRole, def, person, stage, setStage, live } = useRole();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const path = usePathname();
  // Hidden once people sign in for real (staging and later): roles then come from the database.
  if (live || !["/admin", "/portal", "/partner"].some((a) => path.startsWith(a))) return null;
  return (
    <div className="fixed right-3 bottom-[84px] lg:bottom-4 lg:right-4 z-[70] print:hidden flex flex-col items-end">
      {open && (
        <div role="dialog" aria-label="Switch prototype role" className="mb-2 w-72 max-h-[75vh] overflow-y-auto rounded-2xl bg-white border border-line shadow-[0_20px_48px_rgba(16,24,40,.22)] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-line bg-tint-2">
            <div><p className="text-sm font-semibold">View the prototype as</p><p className="text-xs text-muted">Prototype only. Not in the real app.</p></div>
            <button aria-label="Close" onClick={() => setOpen(false)} className="p-1 text-muted"><X className="size-4" /></button>
          </div>
          {(["Staff", "Client", "Partner"] as const).map((g) => (
            <div key={g} className="py-1">
              <p className="px-4 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-[.08em] text-faint">{g}</p>
              {roles.filter((r) => r.group === g).map((r) => {
                const p = people[r.personId];
                return (
                  <button key={r.key} onClick={() => { setRole(r.key); setOpen(false); router.push(home[r.area]); }}
                    className={cx("w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-soft", r.key === role && "bg-tint")}>
                    <Avatar name={p.name} color={p.color} size={26} />
                    <span className="flex-1"><span className="block text-sm font-semibold">{p.name}</span><span className="text-xs text-muted">{r.label}</span></span>
                  </button>
                );
              })}
            </div>
          ))}
          {path.startsWith("/portal") && (
            <div className="border-t border-line py-2">
              <p className="px-4 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-[.08em] text-faint">Client journey moment</p>
              {clientStages.map((c) => (
                <button key={c.key} onClick={() => { setStage(c.key); setOpen(false); router.push("/portal"); }}
                  className={cx("w-full px-4 py-1.5 text-left hover:bg-soft", c.key === stage && "bg-tint")}>
                  <span className="block text-sm font-semibold">{c.label}</span><span className="text-xs text-muted">{c.sub}</span>
                </button>
              ))}
              <button onClick={() => { setOpen(false); router.push("/portal/registered"); }} className="w-full px-4 py-1.5 text-left hover:bg-soft">
                <span className="block text-sm font-semibold">Registered</span><span className="text-xs text-muted">The celebration page</span>
              </button>
            </div>
          )}
        </div>
      )}
      <button onClick={() => setOpen((o) => !o)} aria-label={`Prototype: viewing as ${person.name}, ${def.label}. Switch role`} className="flex items-center gap-2 h-10 px-3 lg:pl-2 lg:pr-3.5 rounded-full bg-ink/90 text-white text-[13px] font-semibold shadow-lg">
        <Users className="size-4 lg:ml-1" /><span className="hidden lg:inline">{person.name.split(" ")[0]} · {def.label}</span>
      </button>
    </div>
  );
}
