"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { Alert, Avatar, Button, Chip, PageHead, Panel, TickList } from "@/components/ui";
import { useRole, clientCan } from "@/lib/role";

const clauses = [
  ["1. Name", "The name of the CIO is Northside Community Food Bank.", false],
  ["2. National location of principal office", "The CIO must have a principal office in England.", false],
  ["3. Objects", "The objects of the CIO are, for the public benefit, the prevention or relief of poverty in the City of Leeds, in particular by providing food and essential goods to people in need.", true],
  ["4. Powers", "The CIO has power to do anything which is calculated to further its objects or is conducive or incidental to doing so…", false],
] as const;

export default function Constitution() {
  const { role } = useRole();
  const [ok, setOk] = useState(true), [done, setDone] = useState<"" | "approved" | "change">("");
  return (
    <>
      <PageHead title="Check your constitution" sub="This is your charity's rulebook. Sarah has written it from your answers." actions={<Chip tone={done === "approved" ? "ok" : "warn"} dot>{done === "approved" ? "Approved" : "Waiting for your approval"}</Chip>} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <div className="flex flex-wrap justify-between items-center gap-3 px-5 py-3.5"><div><h2 className="text-[17px] font-semibold">Your constitution</h2><p className="text-[13px] text-muted">Version 3 · based on the Commission&apos;s Foundation model · 14 pages</p></div><Button size="sm"><Download className="size-4" />PDF</Button></div>
            {clauses.map(([t, p, hl]) => (
              <div key={t} className={`px-5 py-4 border-t border-line ${hl ? "bg-[#FAFAFF]" : ""}`}>
                <h3 className="font-semibold mb-1.5">{t}</h3>
                <p className="font-serif text-[16px] leading-[27px]">{p}</p>
                {hl && <div className="mt-2.5 flex gap-2.5 rounded-[10px] bg-tint p-3 text-sm"><Avatar name="Sarah Ahmed" color="#6D5BD0" size={24} /><span><strong>In plain English:</strong> your charity exists to help people in Leeds who can&apos;t afford food. This is the most important sentence; the Commission reads it closely.</span></div>}
              </div>
            ))}
            <p className="px-5 py-3.5 border-t border-line text-center text-sm text-muted">+ 26 more clauses. Most are the standard wording the Commission expects.</p>
          </section>
          <Panel title="What we changed from the model"><TickList items={["Your objects, written from your answers", "Minimum of 3 trustees, maximum of 9", "Trustees can meet by video call"]} /></Panel>
        </div>
        <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-3 lg:sticky lg:top-6">
          {done ? (
            <Alert tone={done === "approved" ? "ok" : "info"} title={done === "approved" ? "Approved. Thank you!" : "Sarah will be in touch"}>{done === "approved" ? "It goes to our compliance team next." : "Tell her what you'd like to change in Messages."}</Alert>
          ) : clientCan.approve(role) ? (
            <>
              <h2 className="text-[17px] font-semibold">Happy with it?</h2>
              <p className="text-sm text-muted">Approving means we can send it to our compliance team, then to the Commission.</p>
              <label className="flex gap-2.5 items-start text-sm"><input type="checkbox" checked={ok} onChange={() => setOk(!ok)} className="size-[18px] mt-0.5 accent-[#1E1850]" /> I&apos;ve read it and the trustees agree</label>
              <Button variant="primary" disabled={!ok} onClick={() => setDone("approved")}>Approve constitution</Button>
              <Button onClick={() => setDone("change")}>Ask for a change</Button>
            </>
          ) : (
            <p className="text-sm text-muted">Only the Owner (Amina) can approve the constitution. You can read it and suggest changes in Messages.</p>
          )}
        </section>
      </div>
    </>
  );
}
