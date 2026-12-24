import Link from "next/link";
import { Avatar, Button, Chip, PageHead } from "@/components/ui";

const threads = [["Northside Community Food Bank", "Amina Khan", "Sorry for the delay! We run Tues to Sat…", "2 min", "Sarah", "bad", "Reply overdue", true, "app-0142"], ["Riverside Gurdwara", "Harjit Singh", "Thanks, the trustee form is uploaded now.", "18 min", "Tom", "info", "Docs", true, "app-0149"], ["Bright Futures Bradford", "Fatima Khan", "Can we change our charity name before submission?", "1 h", "Unassigned", "warn", "Unassigned", true, ""], ["Al-Noor Education Trust", "Imran Ali", "Receipt please for our treasurer", "3 h", "Sarah", "mute", "Billing", true, "app-0158"], ["St Mark's Food Pantry", "Ann Booth", "Brilliant, thank you so much!", "Yesterday", "James", "ok", "Registered", false, "app-0118"]] as const;

export function PrototypeInbox() {
  return (
    <>
      <PageHead title="Inbox" sub="Every client conversation in one place. Reply as yourself, or leave a note only staff can see." actions={<Button variant="primary">New message</Button>} />
      <div className="flex flex-wrap gap-2">{["Mine (4)", "Unassigned (1)", "Overdue (1)", "All open (12)", "Closed"].map((t, i) => <span key={t} className={`h-9 px-3.5 inline-flex items-center rounded-lg text-sm font-semibold ${i === 0 ? "bg-navy text-white" : "bg-white border border-line"}`}>{t}</span>)}</div>
      <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        {threads.map(([org, who, prev, t, ow, k, tag, unread, id]) => (
          <Link key={org} href={id ? `/admin/applications/${id}/messages` : "/admin/enquiries"} className="flex gap-3 px-4 py-3.5 border-t first:border-t-0 border-line hover:bg-[#FAFAFC]">
            <span className={`size-2 rounded-full mt-2 flex-none ${unread ? "bg-coral" : ""}`} />
            <Avatar name={who} color="#4B5065" size={34} />
            <span className="flex-1 min-w-0"><span className="flex justify-between gap-2"><span className="font-semibold truncate">{org}</span><span className="text-[13px] text-muted whitespace-nowrap">{t}</span></span><span className="block text-sm text-muted truncate">{who}: {prev}</span><span className="flex gap-1.5 mt-1"><Chip tone={k}>{tag}</Chip><Chip>{ow}</Chip></span></span>
          </Link>
        ))}
      </section>
    </>
  );
}
