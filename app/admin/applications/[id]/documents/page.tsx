"use client";
import { useState } from "react";
import { FileText, Image as Img, Lock } from "lucide-react";
import { Button, Chip, type Tone } from "@/components/ui";

type R = [typeof FileText, string, string, string, string, string, Tone, boolean?];
const ids: R[] = [[Img, "Amina Khan · Passport", "JPG · 1.8 MB", "Amina Khan", "12 Nov", "Approved", "ok", true], [Img, "Daniel Okafor · Driving licence", "JPG · 2.1 MB", "Daniel Okafor", "12 Nov", "Approved", "ok", true], [Img, "Grace Ali · Passport", "PDF · 640 KB", "Grace Ali", "25 Nov", "Needs review", "info", true], [Img, "Peter Shaw · Proof of address", "Photo was blurry, asked to re-upload", "Peter Shaw", "24 Nov", "Rejected", "bad", true]];
const apps: R[] = [[FileText, "CIO constitution v3", "PDF · 212 KB · 3 versions", "Sarah Ahmed", "25 Nov", "Approved", "ok"], [FileText, "Trustee declarations", "4 signed forms", "Trustees", "21 Nov", "Signed", "ok"], [FileText, "Financial projections", "XLSX · 48 KB", "Amina Khan", "4 Nov", "Needs review", "info"], [FileText, "Leeds Foundation grant letter", "Requested 26 Nov", "Amina Khan", "Due Fri", "Missing", "warn"], [FileText, "Submission pack", "Built automatically", "System", "—", "After sign-off", "mute"]];

export default function Documents() {
  const [checks, setChecks] = useState([true, true, false, false]);
  const [status, setStatus] = useState("");
  const Group = ({ t, s, rows }: { t: string; s: string; rows: R[] }) => (
    <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
      <div className="px-4 py-3.5"><h3 className="text-[15px] font-semibold">{t}</h3><p className="text-[13px] text-muted">{s}</p></div>
      {rows.map(([Icon, n, m, who, when, st, k, lock]) => (
        <div key={n} className={`flex flex-wrap sm:flex-nowrap items-center gap-3 px-4 py-3 border-t border-line ${n.startsWith("Grace") ? "bg-tint-2" : ""}`}>
          <span className="size-8 rounded-lg bg-soft flex items-center justify-center flex-none"><Icon className="size-4 text-muted" /></span>
          <div className="flex-1 min-w-[160px]"><p className="text-sm font-semibold flex items-center gap-1.5">{n}{lock && <Lock className="size-3 text-faint" />}</p><p className="text-xs text-faint">{m}</p></div>
          <span className="hidden md:block text-[13px] text-muted w-28">{who}<br /><span className="text-faint">{when}</span></span>
          <Chip tone={n.startsWith("Grace") && status ? (status === "ok" ? "ok" : "bad") : k} dot>{n.startsWith("Grace") && status ? (status === "ok" ? "Approved" : "Rejected") : st}</Chip>
          <button className="text-[13px] font-semibold text-navy w-14 text-right">{st === "Missing" ? "Request" : st === "Needs review" ? "Review" : "View"}</button>
        </div>
      ))}
    </section>
  );
  return (
    <>
      <div className="flex flex-wrap justify-between items-end gap-3"><div><h2 className="text-lg font-semibold">Documents</h2><p className="text-sm text-muted">11 files · 2 to review · 1 missing</p></div><div className="flex gap-2"><Button>Download all</Button><Button variant="primary">Request a document</Button></div></div>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <Group t="Identity documents" s="Restricted. Only the case manager and compliance can open these. Deleted 30 days after registration." rows={ids} />
          <Group t="Application documents" s="What goes to the Charity Commission." rows={apps} />
        </div>
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden lg:sticky lg:top-6">
          <div className="px-4 py-3.5 flex justify-between items-center border-b border-line"><div><h3 className="text-[15px] font-semibold">Grace Ali · Passport</h3><p className="text-xs text-faint">Uploaded 25 Nov by Grace Ali · view logged</p></div><Chip tone="info" dot>Needs review</Chip></div>
          <div className="m-4 h-52 rounded-[10px] flex flex-col items-center justify-center gap-2 text-sm text-muted" style={{ background: "repeating-linear-gradient(135deg, #EEF0F4 0 12px, #F5F6F9 12px 24px)" }}><Img className="size-8 text-faint" />Passport photo page<span className="text-xs text-faint">Watermarked preview</span></div>
          <div className="px-4 pb-4 flex flex-col gap-2.5">
            <p className="text-[13px] font-semibold text-muted">Check before approving</p>
            {["Name matches trustee record", "Document in date (expires 2031)", "Photo and details clearly readable", "Date of birth matches declaration"].map((t, i) => <label key={t} className="flex gap-2.5 items-center text-sm"><input type="checkbox" checked={checks[i]} onChange={() => setChecks(checks.map((c, j) => (j === i ? !c : c)))} className="size-4 accent-[#1E1850]" />{t}</label>)}
            {status ? <p className={`text-sm font-semibold ${status === "ok" ? "text-ok" : "text-bad"}`}>{status === "ok" ? "✓ Approved. Grace has been told." : "Rejected. Grace was asked for a new photo."}</p> : (
              <div className="flex gap-2 mt-1"><Button variant="primary" disabled={!checks.every(Boolean)} onClick={() => setStatus("ok")}>Approve</Button><Button onClick={() => setStatus("bad")}>Reject with reason</Button></div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
