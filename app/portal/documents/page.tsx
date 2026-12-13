"use client";
import { useRef, useState } from "react";
import { FileText, Image as Img, Lock, Upload, ShieldCheck } from "lucide-react";
import { Alert, Button, Chip, EmptyState, PageHead, type Tone } from "@/components/ui";
import { CaseManagerCard } from "@/components/client-bits";
import { useRole } from "@/lib/role";

type Row = { icon: typeof FileText; name: string; meta: string; status: string; tone: Tone; action: string; lock?: boolean };

function Group({ title, sub, rows, empty }: { title: string; sub: string; rows: Row[]; empty?: string }) {
  return (
    <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
      <div className="px-5 py-4"><h2 className="text-[17px] font-semibold">{title}</h2><p className="text-[13px] text-muted">{sub}</p></div>
      {rows.map((r) => (
        <div key={r.name} className="flex items-center gap-3.5 px-5 py-3.5 border-t border-line">
          <span className="size-[38px] rounded-[10px] bg-soft flex items-center justify-center flex-none"><r.icon className="size-[18px] text-muted" /></span>
          <div className="flex-1 min-w-0"><p className="font-semibold text-[15px] flex items-center gap-1.5">{r.name}{r.lock && <Lock className="size-3.5 text-faint" />}</p><p className="text-[13px] text-faint">{r.meta}</p></div>
          <span className="hidden sm:inline"><Chip tone={r.tone} dot>{r.status}</Chip></span>
          <button className="text-sm font-semibold text-navy whitespace-nowrap">{r.action}</button>
        </div>
      ))}
      {empty && <p className="px-5 py-6 border-t border-line text-center text-sm text-muted">{empty}</p>}
    </section>
  );
}

export default function Documents() {
  const { role, stage } = useRole();
  const [uploaded, setUploaded] = useState<string | null>(null);
  const [tooBig, setTooBig] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const viewer = role === "viewer";
  const pick = () => input.current?.click();
  const onFile = (f?: File) => {
    if (!f) return;
    if (f.size > 20 * 1024 * 1024) { setTooBig(true); setUploaded(null); return; }
    setTooBig(false); setUploaded(f.name);
  };
  const fileInput = <input ref={input} type="file" accept=".pdf,.jpg,.jpeg,.png,.heic,.docx" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />;
  const status = tooBig
    ? <Alert tone="bad" title="That file is too large" action={<Button onClick={pick}>Choose another file</Button>}>Files must be under 20 MB. Try a photo instead of a scan, or a PDF.</Alert>
    : uploaded ? <Alert tone="ok" title={`${uploaded} uploaded. Thank you!`}>Sarah will check it today.</Alert> : null;
  if (stage === "new") return (
    <>
      {fileInput}
      <PageHead title="Documents" sub="Everything for your application, in one place." actions={!viewer && <Button variant="primary" onClick={pick}><Upload className="size-4" />Upload a document</Button>} />
      {status}
      {uploaded ? <Group title="Your uploads" sub="Sarah checks everything within a working day." rows={[{ icon: FileText, name: uploaded, meta: "Uploaded just now", status: "With Sarah", tone: "info", action: "View" }]} />
          : <section className="bg-white border border-line rounded-card shadow-card"><EmptyState icon={<FileText className="size-5 text-muted" />} title="No documents yet" text="When you or Sarah add documents, they’ll appear here." action={!viewer && <Button variant="primary" onClick={pick}>Upload a document</Button>} /></section>}
    </>
  );
  return (
    <>
      {fileInput}
      <PageHead title="Documents" sub="Everything for your application, in one place." actions={!viewer && <Button variant="primary" onClick={pick}><Upload className="size-4" />Upload a document</Button>} />
      {!viewer && (status ?? <Alert tone="warn" title="1 document needed from you" action={<Button variant="primary" onClick={pick}>Upload now</Button>}>Leeds Foundation grant letter · due Friday</Alert>)}
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_280px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <Group title="Your application" sub="What we'll send to the Charity Commission." rows={[
            { icon: FileText, name: "Your constitution", meta: "PDF · approved by you on 25 Nov", status: "Approved", tone: "ok", action: "Download" },
            { icon: FileText, name: "Trustee declarations", meta: "4 signed forms", status: "Signed", tone: "ok", action: "Download" },
            { icon: FileText, name: "Financial projections", meta: "Spreadsheet · 4 Nov", status: "With Sarah", tone: "info", action: "View" },
            { icon: FileText, name: "Leeds Foundation grant letter", meta: uploaded ? `Uploaded just now · ${uploaded}` : "Needed by Friday", status: uploaded ? "With Sarah" : "Needed", tone: uploaded ? "info" : "warn", action: uploaded ? "View" : "Upload" },
          ]} />
          {!viewer && (
            <Group title="Identity documents" sub="Private. Only your case manager and our compliance team can see these." rows={[
              { icon: Img, name: "Amina Khan · Passport", meta: "You · 12 Nov", status: "Checked", tone: "ok", action: "View", lock: true },
              { icon: Img, name: "Daniel Okafor · Driving licence", meta: "Daniel · 12 Nov", status: "Checked", tone: "ok", action: "View", lock: true },
              { icon: Img, name: "Grace Ali · Passport", meta: "Grace · 25 Nov", status: "Being checked", tone: "info", action: "View", lock: true },
              { icon: Img, name: "Peter Shaw · Proof of address", meta: "We asked Peter for a clearer photo", status: "Needs a new photo", tone: "bad", action: "Remind Peter", lock: true },
            ]} />
          )}
          <Group title="From the Charity Commission" sub="Letters and your registration certificate will appear here." rows={[]} empty="Nothing yet. We'll let you know the moment anything arrives." />
        </div>
        <div className="flex flex-col gap-5">
          <section className="bg-white border border-line rounded-card shadow-card p-4 flex flex-col gap-2.5">
            <span className="size-9 rounded-[10px] bg-ok-bg flex items-center justify-center"><ShieldCheck className="size-[18px] text-ok" /></span>
            <p className="font-semibold">Your documents are safe</p>
            <p className="text-sm text-muted">Encrypted, stored in the UK, and every view is recorded. ID documents are deleted 30 days after you&apos;re registered.</p>
          </section>
          <CaseManagerCard />
        </div>
      </div>
    </>
  );
}
