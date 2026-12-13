"use client";
import { useState } from "react";
import { Modal } from "@/components/choice";
import { Avatar, Button, Chip, PageHead, Panel } from "@/components/ui";
import { Toggle } from "@/components/choice";

const Row = ({ k, v, edit = true }: { k: string; v: string; edit?: boolean }) => (
  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 py-3.5 border-t border-line first:border-t-0"><span className="sm:w-48 text-sm text-muted">{k}</span><span className="flex-1 text-[15px]">{v}</span>{edit && <button className="self-start text-sm font-semibold text-navy">Edit</button>}</div>
);

export default function Account() {
  const [close, setClose] = useState(false);
  return (
    <>
      <PageHead title="Your account" sub="Your details, who can see your charity's portal, and how we contact you." />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <Panel title="Your details" bodyClass="!gap-0 !py-1"><Row k="Name" v="Amina Khan" /><Row k="Email" v="amina@northsidefoodbank.org" /><Row k="Phone" v="07700 900 418" /><Row k="Role" v="Chair and lead contact" edit={false} /></Panel>
          <Panel title="Your charity" bodyClass="!gap-0 !py-1"><Row k="Name" v="Northside Community Food Bank" /><Row k="Structure" v="CIO (Foundation)" edit={false} /><Row k="Address" v="14 Carr Lane, Leeds LS7 3BJ" /></Panel>
          <Panel title="People with access" action="Manage team" actionHref="/portal/team">
            {[["Amina Khan", "#C2410C", "Chair", "Owner", "navy"], ["Daniel Okafor", "#2F6FDB", "Treasurer", "Trustee", "mute"], ["Bilal Hussain", "#0F766E", "Volunteer coordinator", "Contributor", "mute"], ["Ruth Green", "#9333EA", "Accountant", "Viewer", "mute"]].map(([n, c, r, a, k]) => (
              <div key={n} className="flex items-center gap-3"><Avatar name={n} color={c} size={34} /><div className="flex-1"><p className="text-sm font-semibold">{n}</p><p className="text-[13px] text-muted">{r}</p></div><Chip tone={k as "navy" | "mute"}>{a}</Chip></div>
            ))}
          </Panel>
        </div>
        <div className="flex flex-col gap-5">
          <Panel title="Notifications">
            {[["Email me when something needs me", "Recommended", true], ["Text me when something needs me", "To 07700 900 418", true], ["Weekly progress update", "Every Monday", false], ["Offers and news", "No more than once a month", false]].map(([t, s, on]) => (
              <div key={t as string} className="flex items-center gap-3.5"><span className="flex-1"><span className="block text-[15px] font-medium">{t}</span><span className="text-[13px] text-muted">{s}</span></span><Toggle initial={on as boolean} label={t as string} /></div>
            ))}
          </Panel>
          <Panel title="Sign-in and privacy">
            <p className="text-sm text-muted">You sign in with a secure link sent to your email. No password to remember.</p>
            <div className="flex flex-wrap gap-2"><Button size="sm">Download my data</Button><Button size="sm">Sign out everywhere</Button></div>
            <button type="button" onClick={() => setClose(true)} className="self-start text-[13px] font-semibold text-bad">Close my account</button>
          </Panel>
        </div>
      </div>
      <Modal open={close} onClose={() => setClose(false)} title="Close your account?" sub="We'll talk to you first, so nothing is lost by accident."
        footer={<><Button onClick={() => setClose(false)}>Keep my account</Button><Button variant="danger" onClick={() => setClose(false)} note="Request sent. Sarah will call you within a working day.">Ask to close</Button></>}>
        <p className="text-sm">Your application and your charity&apos;s documents belong to you. Before we close anything, Sarah will send you a copy of everything and explain what happens to any work in progress.</p>
        <p className="text-sm text-muted">We keep some records for as long as the law requires (for example payment records). Everything else is deleted.</p>
      </Modal>
    </>
  );
}
