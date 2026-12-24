import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Eye, FileText, PenLine, Sparkles } from "lucide-react";
import { ApplicationService } from "@/lib/services";
import { money, people } from "@/lib/data";
import { Avatar, Bar, Button, Chip, KeyValue, OpenDot, Panel, Tick } from "@/components/ui";
import { NoteBox } from "@/components/admin-bits";
import { hasSupabase } from "@/lib/supabase/env";
import { LiveOverviewPage } from "./live-overview-page";

export default async function Overview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (hasSupabase) return <LiveOverviewPage id={id} />;
  const app = ApplicationService.get(id);
  if (!app) notFound();
  const cm = people[app.owner];
  if (app.paid === 0) return <Early />;
  const ev = [
    [ArrowRight, "#4B3BB0", `${cm.name}`, "moved the application to " + app.stage.toLowerCase(), "Today, 10:42", "All four trustees verified. Objects reworded after the Commission's guidance."],
    [Check, "#1E7A4F", `${app.lead} (client)`, "approved the governing document", "Yesterday, 16:05", ""],
    [Sparkles, "#C2410C", cm.name, "drafted the charitable objects with AI, then edited by hand", "23 November", ""],
    [FileText, "#4B5065", `${app.lead} (client)`, "uploaded 4 trustee declarations", "21 November", ""],
  ] as const;
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
      <div className="flex flex-col gap-5">
        <Panel title="Open tasks · 3" action="+ Add task" bodyClass="!py-1 !gap-0">
          {[["Confirm opening hours for the public benefit statement", "Waiting on client · asked 20 Nov", "Due Fri", "warn", app.lead, "#C2410C"], ["Compliance sign-off", "Compliance Manager", "Due Thu", "info", "James Lee", "#1E7A4F"], ["Prepare submission pack", "After sign-off", "28 Nov", "mute", cm.name, cm.color]].map(([t, w, d, k, o, c], i) => (
            <div key={t} className={`flex items-start gap-3 py-3 ${i ? "border-t border-line" : ""}`}>
              <span className="size-[18px] rounded-[5px] border-[1.5px] border-line-strong mt-0.5 flex-none" />
              <div className="flex-1"><p className="text-sm font-medium">{t}</p><p className="text-[13px] text-muted">{w}</p></div>
              <Chip tone={k as "warn"}>{d}</Chip><Avatar name={o} color={c} size={24} />
            </div>
          ))}
        </Panel>
        <Panel title="Activity" action="Filter">
          <ol>
            {ev.map(([Icon, c, who, what, when, note], i) => (
              <li key={i} className="relative flex gap-3.5 pb-4">
                {i < ev.length - 1 && <span className="absolute left-[13px] top-[30px] bottom-0 w-0.5 bg-line" />}
                <span className="size-7 rounded-full flex items-center justify-center flex-none" style={{ background: c + "1A" }}><Icon className="size-3.5" style={{ color: c }} strokeWidth={2.2} /></span>
                <div className="flex-1 pt-0.5"><p className="text-sm"><strong>{who}</strong> {what}</p><p className="text-xs text-faint">{when}</p>{note && <p className="mt-2 rounded-lg bg-page px-3 py-2.5 text-[13px] text-muted">{note}</p>}</div>
              </li>
            ))}
          </ol>
          <NoteBox />
        </Panel>
      </div>
      <div className="flex flex-col gap-5">
        <Panel title="Payment" action="View" actionHref={`/admin/applications/${app.id}/payments`}>
          <div className="flex justify-between text-sm"><span className="text-muted">Paid</span><span className="tabular"><strong>{money(app.paid)}</strong> <span className="text-faint">of {money(app.fee)}</span></span></div>
          <Bar value={(app.paid / app.fee) * 100} color="#1E7A4F" />
          <p className="text-xs text-faint">{app.paid < app.fee ? "Next instalment at compliance sign-off · Direct Debit" : "Paid in full"}</p>
        </Panel>
        <Panel title="Details" action="Edit">
          <KeyValue rows={[["Reference", app.ref], ["Structure", app.structure], ["Regulator", app.regulator], ["Case manager", <span key="cm" className="inline-flex items-center gap-1.5"><Avatar name={cm.name} color={cm.color} size={20} />{cm.name}</span>], ["Referred by", app.partner ?? "Website"], ["Opened", "2 Nov 2026"]]} />
        </Panel>
        <Panel title="Our guarantees on this application">
          {[["Fee fixed", money(app.fee)], ["Regulator queries handled", "0 so far"], ["Free resubmissions", "0 used"], ["Named case manager", "Yes"]].map(([a, b]) => <div key={a} className="flex items-center gap-2.5 text-sm"><Tick /><span className="flex-1">{a}</span><span className="text-muted tabular">{b}</span></div>)}
        </Panel>
        <Panel title="Key documents" action={`All ${app.docs}`} actionHref={`/admin/applications/${app.id}/documents`}>
          {[["Constitution v3", "PDF · 212 KB", "Approved", "ok"], ["Trustee declarations", "4 files", "Signed", "ok"], ["Submission pack", "Generated after sign-off", "Waiting", "mute"]].map(([a, b, c, k]) => (
            <div key={a} className="flex items-center gap-3"><span className="size-8 rounded-lg bg-soft flex items-center justify-center flex-none"><FileText className="size-4 text-muted" /></span><div className="flex-1"><p className="text-sm font-medium">{a}</p><p className="text-xs text-faint">{b}</p></div><Chip tone={k as "ok"}>{c}</Chip></div>
          ))}
        </Panel>
      </div>
    </div>
  );
}

function Early() {
  const steps: [string, string, "ok" | "open" | "todo"][] = [["Quote and invite sent", "Today, 15:02 · email and text", "ok"], ["Opened", "Today, 15:20 · on iPhone", "ok"], ["Joined the portal", "Today, 15:21", "ok"], ["Deposit paid", "Waiting · quote valid until 26 Dec", "open"], ["First steps started", "After payment", "todo"]];
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
      <div className="flex flex-col gap-5">
        <Panel title="Getting Hannah started">
          <ol>
            {steps.map(([a, b, k], i) => (
              <li key={a} className="relative flex gap-3.5 pb-5 last:pb-0">
                {i < steps.length - 1 && <span className={`absolute left-[10px] top-6 bottom-0 w-0.5 ${k === "ok" ? "bg-ok" : "bg-line"}`} />}
                {k === "ok" ? <Tick size={22} /> : k === "open" ? <span className="size-[22px] rounded-full border-2 border-navy shadow-[0_0_0_4px_rgba(30,24,80,.12)] flex items-center justify-center flex-none"><span className="size-2 rounded-full bg-navy" /></span> : <OpenDot size={22} />}
                <div><p className={`font-semibold text-[15px] ${k === "todo" ? "text-faint" : ""}`}>{a}</p><p className="text-[13px] text-muted">{b}</p></div>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2 pt-3.5 border-t border-line"><Button variant="primary">Nudge Hannah</Button><Button href="send-quote">Resend invite</Button><Button href="payments">Take a payment</Button></div>
        </Panel>
        <Panel title="What Hannah has looked at">
          {[["Opened the quote", "15:21"], ["Read what's included", "15:22"], ["Switched payment to Direct Debit", "15:24"], ["Left the page", "15:25"]].map(([a, b]) => <div key={a} className="flex items-center gap-3 text-sm"><Eye className="size-4 text-muted" /><span className="flex-1">{a}</span><span className="text-xs text-faint">{b}</span></div>)}
          <p className="rounded-lg bg-warn-bg px-3 py-2.5 text-[13px] text-warn">She stopped at payment. A quick call often helps: she may need to check with her treasurer.</p>
        </Panel>
      </div>
      <div className="flex flex-col gap-5">
        <Panel title="Quote Q-0163" action="Edit" actionHref="/admin/quotes"><KeyValue rows={[["Registration", "£2,000"], ["Safeguarding policy", "£150"], ["Total, fixed", "£2,150"], ["Plan", "£600, £775, £775"], ["Valid until", "26 Dec"]]} /></Panel>
        <Panel title="People">
          {[["Hannah Price", "#0F766E", "Owner · Chair", "Joined", "ok"], ["Sarah Ahmed", "#6D5BD0", "Case manager", "Assigned", "mute"], ["CVS West Yorkshire", "#C2410C", "Referring partner", "Notified", "mute"]].map(([n, c, r, s, k]) => <div key={n} className="flex items-center gap-2.5"><Avatar name={n} color={c} size={30} /><div className="flex-1"><p className="text-sm font-semibold">{n}</p><p className="text-xs text-faint">{r}</p></div><Chip tone={k as "ok"}>{s}</Chip></div>)}
        </Panel>
        <p className="text-sm"><Link href="/admin/applications/app-0163/fill" className="inline-flex items-center gap-1.5 font-semibold text-navy"><PenLine className="size-4" />Fill in the form for Hannah</Link></p>
      </div>
    </div>
  );
}
