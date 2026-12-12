import { Check } from "lucide-react";
import { Avatar, Bar, Button, Chip } from "@/components/ui";

const T: [string, string, string, string, [string, string][], string?][] = [
  ["Amina Khan", "Chair", "#C2410C", "amina@northsidefoodbank.org", [["ok", "ID verified"], ["ok", "Address verified"], ["ok", "Declaration signed"], ["ok", "Removed trustees register"], ["ok", "Disqualified directors"], ["ok", "Insolvency register"]], "Lead contact"],
  ["Daniel Okafor", "Treasurer", "#2F6FDB", "daniel.okafor@gmail.com", [["ok", "ID verified"], ["ok", "Address verified"], ["ok", "Declaration signed"], ["ok", "Removed trustees register"], ["ok", "Disqualified directors"], ["ok", "Insolvency register"]]],
  ["Grace Ali", "Secretary", "#1E7A4F", "grace.ali@outlook.com", [["info", "ID in review"], ["ok", "Address verified"], ["ok", "Declaration signed"], ["ok", "Removed trustees register"], ["ok", "Disqualified directors"], ["ok", "Insolvency register"]]],
  ["Peter Shaw", "Trustee", "#6D5BD0", "p.shaw@btinternet.com", [["ok", "ID verified"], ["bad", "Address re-upload"], ["ok", "Declaration signed"], ["ok", "Removed trustees register"], ["ok", "Disqualified directors"], ["ok", "Insolvency register"]]],
];
const color = { ok: "#1E7A4F", bad: "#B42318", info: "#4B3BB0" } as Record<string, string>;

export default function Trustees() {
  return (
    <>
      <div className="flex flex-wrap justify-between items-end gap-3"><div><h2 className="text-lg font-semibold">Trustees</h2><p className="text-sm text-muted max-w-2xl">Each trustee is checked against the Charity Commission&apos;s removed trustees register, Companies House disqualified directors and the Insolvency Service.</p></div><div className="flex gap-2"><Button>Run checks again</Button><Button variant="primary">+ Invite trustee</Button></div></div>
      <section className="bg-white border border-line rounded-card shadow-card px-5 py-4 flex flex-wrap gap-x-7 gap-y-2 text-sm">
        {[["4 trustees", "(minimum 3)", true], ["No close relatives", "declared", true], ["All over 18", "confirmed", true], ["2 checks", "still open", false]].map(([a, b, ok]) => <span key={a as string} className="inline-flex items-center gap-2"><span className={`size-[18px] rounded-full flex items-center justify-center ${ok ? "bg-ok" : "bg-gold"}`}>{ok ? <Check className="size-2.5 text-white" strokeWidth={3.2} /> : <span className="text-white text-[11px] font-bold">!</span>}</span><strong>{a}</strong> <span className="text-muted">{b}</span></span>)}
      </section>
      <div className="grid md:grid-cols-2 gap-5">
        {T.map(([n, r, c, e, checks, tag]) => {
          const done = checks.filter(([k]) => k === "ok").length;
          return (
            <section key={n} className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-3.5">
              <div className="flex items-center gap-3"><Avatar name={n} color={c} size={44} /><div className="flex-1 min-w-0"><p className="font-semibold text-base">{n}</p><p className="text-[13px] text-muted truncate">{r} · {e}</p></div>{tag && <Chip>{tag}</Chip>}</div>
              <div className="flex justify-between items-center">{done === 6 ? <Chip tone="ok" dot>All checks passed</Chip> : <Chip tone="warn" dot>{done} of 6 checks</Chip>}<span className="text-xs text-faint">Checked 26 Nov</span></div>
              <Bar value={(done / 6) * 100} color={done === 6 ? "#1E7A4F" : "#C9A227"} h={4} />
              <ul className="grid grid-cols-2 gap-2">{checks.map(([k, t]) => <li key={t} className="flex items-center gap-2 text-[13px]" style={{ color: k === "ok" ? "#1B1D2A" : color[k] }}><span className="size-4 rounded-full flex items-center justify-center flex-none" style={{ background: color[k] }}>{k === "ok" ? <Check className="size-2.5 text-white" strokeWidth={3.2} /> : <span className="text-white text-[10px] font-bold">!</span>}</span>{t}</li>)}</ul>
              <div className="flex gap-2 pt-3 border-t border-line"><Button size="sm">View profile</Button>{done < 6 && <Button size="sm">Resend link</Button>}<Button size="sm">Message</Button></div>
            </section>
          );
        })}
      </div>
    </>
  );
}
