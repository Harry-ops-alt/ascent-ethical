import { Avatar, Button } from "@/components/ui";

const A = [["Today, 10:44", "James Lee", "#1E7A4F", "Compliance Manager", "Added an internal note", "Messages", "Office · Chrome"], ["Today, 10:42", "Sarah Ahmed", "#6D5BD0", "Case Officer", "Changed stage", "Drafting → Compliance review", "Office · Chrome"], ["Today, 10:41", "Amina Khan", "#C2410C", "Client", "Sent a message", "Messages", "iPhone · Safari"], ["Today, 09:15", "Sarah Ahmed", "#6D5BD0", "Case Officer", "Requested a document", "Leeds Foundation grant letter", "Office · Chrome"], ["25 Nov, 16:05", "Amina Khan", "#C2410C", "Client", "Approved document", "CIO constitution v3", "Laptop · Edge"], ["25 Nov, 14:22", "Sarah Ahmed", "#6D5BD0", "Case Officer", "Opened identity document", "Grace Ali · Passport", "Office · Chrome"], ["25 Nov, 11:03", "Grace Ali", "#1E7A4F", "Trustee", "Uploaded document", "Passport", "Android · Chrome"], ["24 Nov, 17:40", "Sarah Ahmed", "#6D5BD0", "Case Officer", "Rejected document", "Peter Shaw · Proof of address · “Photo was blurry”", "Office · Chrome"], ["23 Nov, 15:12", "Sarah Ahmed", "#6D5BD0", "Case Officer", "Edited AI draft", "Charitable objects · 214 words changed", "Office · Chrome"], ["23 Nov, 15:01", "Assist", "#4B3BB0", "Automated", "Generated AI draft", "Charitable objects", "—"], ["12 Nov, 10:30", "System", "#8A8FA3", "Automated", "Ran trustee checks", "4 trustees · 3 registers · all clear", "—"], ["2 Nov, 14:18", "Stripe", "#635BFF", "Payments", "Payment succeeded", "£600.00 deposit · INV-1042", "—"], ["2 Nov, 14:10", "Harun", "#1E1850", "Super Admin", "Assigned case manager", "Sarah Ahmed", "Home · Safari"]];

export default function Audit() {
  return (
    <>
      <div className="flex flex-wrap justify-between items-end gap-3"><div><h2 className="text-lg font-semibold">Audit log</h2><p className="text-sm text-muted">A permanent record of every change and every time someone opened an identity document. Nobody can edit or delete it.</p></div><div className="flex gap-2"><Button>Export PDF</Button><Button>Export CSV</Button></div></div>
      <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        <div className="flex flex-wrap gap-2 px-4 py-3 border-b border-line">{["Everything", "Stage changes", "Documents", "Identity access", "Payments", "Messages", "AI"].map((t, i) => <span key={t} className={`h-[30px] px-3 inline-flex items-center rounded-full text-[13px] font-semibold ${i === 0 ? "bg-navy text-white" : "bg-soft text-muted"}`}>{t}</span>)}</div>
        <div className="overflow-x-auto"><table className="stack w-full text-sm">
          <thead className="bg-[#FAFAFC]"><tr>{["When", "Who", "Action", "Detail", "Device"].map((h) => <th key={h} scope="col" className="text-left px-4 py-2.5 text-xs font-semibold uppercase tracking-[.04em] text-muted">{h}</th>)}</tr></thead>
          <tbody>{A.map(([t, w, c, r, a, d, dev]) => <tr key={t + a}><td className="px-4 py-2.5 border-t border-line text-[13px] text-muted whitespace-nowrap tabular">{t}</td><td className="px-4 py-2.5 border-t border-line"><div className="flex items-center gap-2.5"><Avatar name={w} color={c} size={24} /><span><span className="block font-semibold">{w}</span><span className="text-xs text-faint">{r}</span></span></div></td><td className="px-4 py-2.5 border-t border-line whitespace-nowrap">{a}</td><td className="px-4 py-2.5 border-t border-line text-[13px] text-muted">{d}</td><td className="px-4 py-2.5 border-t border-line text-xs text-faint whitespace-nowrap">{dev}</td></tr>)}</tbody>
        </table></div>
        <div className="px-4 py-3 border-t border-line flex justify-between items-center text-[13px] text-muted"><span>13 of 142 events</span><Button size="sm">Load more</Button></div>
      </section>
    </>
  );
}
