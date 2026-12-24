"use client";
import { useState } from "react";
import { Calendar, Search } from "lucide-react";
import { EnquiryService } from "@/lib/services";
import { Avatar, Button, Chip, PageHead, StatStrip, Textarea, cx } from "@/components/ui";

export function PrototypeEnquiries() {
  const list = EnquiryService.list();
  const [sel, setSel] = useState(list[0].id);
  const e = list.find((x) => x.id === sel)!;
  return (
    <>
      <PageHead title="Enquiries" sub="People who've asked about registering. Reply fast: half become clients." actions={<><Button>Log a phone call</Button><Button variant="primary">+ New enquiry</Button></>} />
      <StatStrip items={[{ label: "New this week", value: "9" }, { label: "Consultations booked", value: "4" }, { label: "Became clients", value: "46%", tone: "#1E7A4F" }, { label: "Avg. first reply", value: "2 h" }]} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[340px_minmax(0,1fr)] gap-5 items-start">
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="p-3.5"><label className="flex items-center gap-2 h-9 px-2.5 rounded-lg border border-line"><Search className="size-4 text-faint" /><input aria-label="Search enquiries" placeholder="Search enquiries" className="flex-1 outline-none text-sm" /></label></div>
          {list.map((x) => (
            <button key={x.id} onClick={() => setSel(x.id)} className={cx("w-full text-left flex gap-3 px-4 py-3.5 border-t border-line", sel === x.id && "bg-tint-2 shadow-[inset_3px_0_0_#1E1850]")}>
              <Avatar name={x.name} color={x.color} size={36} />
              <span className="flex-1 min-w-0"><span className="flex justify-between gap-2"><span className="text-sm font-semibold">{x.org}</span><span className="text-xs text-faint whitespace-nowrap">{x.when}</span></span><span className="block text-[13px] text-muted">{x.name} · {x.source}</span><Chip tone={x.tone} dot className="mt-1">{x.status}</Chip></span>
            </button>
          ))}
        </section>
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="p-5 flex flex-wrap justify-between items-start gap-4 border-b border-line">
            <div className="flex gap-3.5 items-center"><Avatar name={e.name} color={e.color} size={48} /><div><h2 className="text-xl font-semibold">{e.org}</h2><p className="text-sm text-muted">{e.name} · {e.source}</p></div></div>
            <div className="flex gap-2"><Button>Not a fit</Button><Button variant="primary" href="/admin/applications/new">Convert to application →</Button></div>
          </div>
          <div className="grid md:grid-cols-2">
            <div className="p-5 md:border-r border-line flex flex-col gap-4"><h3 className="text-[15px] font-semibold">What they told us</h3>
              <dl className="flex flex-col gap-3.5">{[["What they do", "Weekly youth club and summer holiday activities for 11 to 18 year olds in Kirkstall"], ["Income", "About £15,000 a year, mostly a council grant"], ["Current status", "Unincorporated group with a bank account"], ["Trustees", "5 committee members, willing to become trustees"], ["Timescale", "Funder needs a charity number by April"]].map(([a, b]) => <div key={a}><dt className="text-xs uppercase tracking-[.06em] text-faint">{a}</dt><dd className="text-[15px]">{b}</dd></div>)}</dl>
            </div>
            <div className="p-5 flex flex-col gap-4">
              <div className="flex gap-3 items-center p-3.5 rounded-xl bg-tint"><span className="size-10 rounded-[10px] bg-navy flex items-center justify-center flex-none"><Calendar className="size-[18px] text-white" /></span><div className="flex-1"><p className="font-semibold">Consultation today, 14:00</p><p className="text-[13px] text-muted">Video call · 30 min · with Sarah Ahmed</p></div><Button size="sm" variant="primary">Join</Button></div>
              <h3 className="text-[15px] font-semibold">Consultation notes</h3>
              <Textarea rows={5} defaultValue="Good fit. CIO Foundation recommended, Charity Commission. 5 trustees ready. Needs safeguarding policy (youth work). Wants to pay in 3 instalments. Funder deadline April, so priority." />
              <div className="flex flex-wrap gap-2">{["CIO Foundation", "Charity Commission", "Safeguarding", "Deadline April"].map((t) => <Chip key={t}>{t}</Chip>)}</div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
