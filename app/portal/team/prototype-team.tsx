"use client";
import { useState } from "react";
import { Check, Lock, Mail, ShieldCheck, X } from "lucide-react";
import { Avatar, Button, Chip, PageHead, Field, Textarea, cx, type Tone } from "@/components/ui";
import { Modal } from "@/components/choice";
import { useRole, clientCan } from "@/lib/role";

const ROLES = [
  { n: "Owner", c: "#1E1850", d: "Runs the application. Approves, pays and manages the team.", w: "Amina only. You can pass it on." },
  { n: "Contributor", c: "#6D5BD0", d: "Does the work with you: answers questions, uploads documents, messages Sarah.", w: "For a project lead or volunteer coordinator." },
  { n: "Trustee", c: "#1E7A4F", d: "Signs their declaration, adds their ID and follows progress.", w: "Everyone on your board. Required by law." },
  { n: "Viewer", c: "#2F6FDB", d: "Can see progress and documents. Can't change anything.", w: "For an accountant, funder or adviser." },
];
const RC: Record<string, string> = Object.fromEntries(ROLES.map((r) => [r.n, r.c]));
const CAN: [string, number[]][] = [["See progress and updates", [1, 1, 1, 1]], ["Message the case manager", [1, 1, 1, 0]], ["Answer questions and upload documents", [1, 1, 0, 0]], ["Sign a trustee declaration", [0, 0, 1, 0]], ["Approve the final application", [1, 0, 0, 0]], ["Make payments and see receipts", [1, 0, 0, 0]], ["Invite and remove people", [1, 0, 0, 0]]];

function RoleChip({ r }: { r: string }) {
  return <span className="inline-flex text-[13px] font-semibold px-2.5 py-0.5 rounded-full" style={{ color: RC[r], background: RC[r] + "14" }}>{r}</span>;
}
function Member({ n, c, email, role, extra, status, you }: { n: string; c: string; email: string; role: string; extra: string; status?: [string, Tone]; you?: boolean }) {
  return (
    <div className="flex items-center gap-3.5 px-5 py-3.5 border-t border-line">
      <Avatar name={n} color={c} size={40} />
      <div className="flex-1 min-w-0"><p className="font-semibold text-[15px]">{n}{you && <span className="ml-1 text-xs font-medium text-faint">(you)</span>}</p><p className="text-[13px] text-muted truncate">{extra} · {email}</p></div>
      {status && <span className="hidden md:inline"><Chip tone={status[1]}>{status[0]}</Chip></span>}
      <RoleChip r={role} />
    </div>
  );
}

export function PrototypeTeam() {
  const { role } = useRole();
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState("Contributor");
  const [sent, setSent] = useState(false);
  const [emails, setEmails] = useState(["bilal@northsidefoodbank.org", "sam.r@gmail.com"]);
  const canInvite = clientCan.invite(role);
  return (
    <>
      <PageHead title="Your team" sub="Bring in your trustees, the people doing the work, and anyone who just wants to follow along." actions={canInvite && <Button variant="primary" onClick={() => { setOpen(true); setSent(false); }}>Invite people</Button>} />
      {sent && <p role="status" className="rounded-card bg-ok-bg text-ok px-4 py-3 text-sm font-semibold">✓ {emails.length} invites sent. They&apos;ll appear under &ldquo;Waiting to join&rdquo;.</p>}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {ROLES.map((r) => <div key={r.n} className="bg-white border border-line rounded-card shadow-card p-4 flex flex-col gap-1.5" style={{ borderTop: `3px solid ${r.c}` }}><span className="font-semibold" style={{ color: r.c }}>{r.n}</span><span className="text-[13px] leading-5">{r.d}</span><span className="text-xs text-faint">{r.w}</span></div>)}
      </div>
      <div className="grid grid-cols-1 [&>*]:min-w-0 xl:grid-cols-[minmax(0,1fr)_400px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <div className="px-5 py-4"><h2 className="text-[17px] font-semibold">Trustees · 4</h2><p className="text-[13px] text-muted">The Commission needs at least 3. Each one is checked and signs a declaration.</p></div>
            <Member n="Amina Khan" c="#C2410C" email="amina@northsidefoodbank.org" role="Owner" extra="Chair" status={["All checks done", "ok"]} you={role === "owner"} />
            <Member n="Daniel Okafor" c="#2F6FDB" email="daniel.okafor@gmail.com" role="Trustee" extra="Treasurer" status={["All checks done", "ok"]} />
            <Member n="Grace Ali" c="#1E7A4F" email="grace.ali@outlook.com" role="Trustee" extra="Secretary" status={["ID being checked", "info"]} />
            <Member n="Peter Shaw" c="#6D5BD0" email="p.shaw@btinternet.com" role="Trustee" extra="Trustee" status={["Needs a new photo", "warn"]} />
          </section>
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <div className="px-5 py-4"><h2 className="text-[17px] font-semibold">Team · 2</h2><p className="text-[13px] text-muted">People helping out who aren&apos;t trustees.</p></div>
            <Member n="Bilal Hussain" c="#0F766E" email="bilal@northsidefoodbank.org" role="Contributor" extra="Volunteer coordinator" status={["Active today", "mute"]} you={role === "contributor"} />
            <Member n="Ruth Green" c="#9333EA" email="ruth@greenaccounts.co.uk" role="Viewer" extra="Your accountant" status={["Viewed 3 days ago", "mute"]} you={role === "viewer"} />
          </section>
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <div className="px-5 py-4"><h2 className="text-[17px] font-semibold">Waiting to join · 2</h2><p className="text-[13px] text-muted">Invites last 7 days. We send one friendly reminder.</p></div>
            {[["yusuf.patel@gmail.com", "Trustee", "yesterday", "6 days"], ["funding@leedsfoundation.org", "Viewer", "3 days ago", "4 days"]].map(([e, r, w, x]) => (
              <div key={e} className="flex flex-wrap sm:flex-nowrap items-center gap-3.5 px-5 py-3.5 border-t border-line">
                <span className="size-10 rounded-full border-[1.5px] border-dashed border-line-strong flex items-center justify-center flex-none"><Mail className="size-4 text-faint" /></span>
                <div className="flex-1 min-w-0"><p className="font-semibold text-[15px] truncate">{e}</p><p className="text-[13px] text-muted">Invited by Amina {w} · expires in {x}</p></div>
                <RoleChip r={r} />
                {canInvite && <><button className="text-[13px] font-semibold text-navy">Resend</button><button className="text-[13px] font-semibold text-bad">Cancel</button></>}
              </div>
            ))}
          </section>
        </div>
        <div className="flex flex-col gap-5">
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <h2 className="px-5 py-4 text-[17px] font-semibold">What each role can do</h2>
            <div className="overflow-x-auto"><table className="matrix w-full text-sm">
              <thead className="bg-[#FAFAFC]"><tr><th className="px-4 py-2.5" />{ROLES.map((r) => <th key={r.n} scope="col" className="px-1.5 py-2.5 text-xs font-semibold" style={{ color: r.c }}>{r.n}</th>)}</tr></thead>
              <tbody>{CAN.map(([t, v]) => <tr key={t}><th scope="row" className="text-left px-4 py-2.5 border-t border-line font-medium">{t}</th>{v.map((x, i) => <td key={i} className="text-center border-t border-line">{x ? <Check aria-label="Yes" className="size-[18px] text-ok inline" strokeWidth={2.6} /> : <span aria-label="No" className="text-line-strong">–</span>}</td>)}</tr>)}</tbody>
            </table></div>
            <p className="px-5 py-3 border-t border-line text-[13px] text-muted flex gap-2"><Lock className="size-4 flex-none text-faint" />Everyone&apos;s ID and eligibility answers stay private to them and your case manager.</p>
          </section>
          <section className="rounded-card p-4 bg-tint-2 border border-lilac flex gap-3 text-sm"><ShieldCheck className="size-5 text-purple flex-none" /><div><p className="font-semibold">Leaving? Hand over first.</p><p className="text-muted">If you step down as chair, make another trustee the Owner so nothing stalls. <button className="font-semibold text-navy underline">Transfer ownership</button></p></div></section>
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Invite people" sub="To Northside Community Food Bank" footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { setOpen(false); setSent(true); }}>Send {emails.length} invite{emails.length === 1 ? "" : "s"}</Button></>}>
        <Field label="Email addresses" help="Separate with a comma or press Enter. They don't need an account.">
          <div className="flex flex-wrap gap-1.5 items-center min-h-12 px-2.5 py-1.5 rounded-[10px] border-[1.5px] border-navy">
            {emails.map((e) => <span key={e} className="inline-flex items-center gap-1.5 bg-tint text-navy text-sm font-medium pl-2.5 pr-1 py-1 rounded-lg">{e}<button type="button" aria-label={`Remove ${e}`} onClick={() => setEmails(emails.filter((x) => x !== e))}><X className="size-3.5" /></button></span>)}
            <input aria-label="Add email addresses" placeholder="Add more…" className="flex-1 min-w-[120px] outline-none text-[15px]" onKeyDown={(e) => { const v = (e.target as HTMLInputElement).value.trim(); if ((e.key === "Enter" || e.key === ",") && v) { e.preventDefault(); setEmails([...emails, v]); (e.target as HTMLInputElement).value = ""; } }} />
          </div>
        </Field>
        <div className="flex flex-col gap-2"><span className="text-sm font-semibold">What will they do?</span>
          {ROLES.slice(1).map((r) => (
            <button key={r.n} type="button" role="radio" aria-checked={pick === r.n} onClick={() => setPick(r.n)} className={cx("flex gap-3 text-left p-3.5 rounded-xl", pick === r.n ? "border-[1.5px] border-navy bg-tint-2" : "border border-line")}>
              <span className={cx("size-5 rounded-full flex-none mt-0.5", pick === r.n ? "border-[6px] border-navy" : "border-[1.5px] border-line-strong")} />
              <span><span className="block font-semibold" style={{ color: r.c }}>{r.n}</span><span className="text-[13px] text-muted">{r.d}</span></span>
            </button>
          ))}
        </div>
        {pick === "Trustee" && <p className="flex gap-2.5 p-3 rounded-[10px] bg-ok-bg text-sm text-[#1E5E3F]"><ShieldCheck className="size-[18px] text-ok flex-none" />Trustees get a 10-minute checklist: their details, an eligibility question, photo ID and a declaration to sign.</p>}
        {pick === "Viewer" && <p className="flex gap-2.5 p-3 rounded-[10px] bg-[#EAF1FC] text-sm text-[#1D4E9E]"><Lock className="size-[18px] flex-none" />Viewers can follow progress and read documents, but never see anyone&apos;s ID or payment details.</p>}
        <Field label="Add a personal note (optional)"><Textarea rows={2} defaultValue="Hi both, this is where we're tracking the charity registration. Shout if you get stuck!" /></Field>
      </Modal>
    </>
  );
}
