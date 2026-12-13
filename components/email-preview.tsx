import type { EmailTemplate } from "@/lib/emails";
import { Avatar, LogoMark } from "./ui";

/** How a client email looks in an inbox. The real emails are built with React Email from the same data. */
export function EmailPreview({ t }: { t: EmailTemplate }) {
  return (
    <div className="rounded-card border border-line bg-white overflow-hidden">
      <div className="px-4 py-3 border-b border-line bg-[#FAFAFC] text-[13px] flex flex-col gap-0.5">
        <p><span className="text-faint">Subject: </span><strong>{t.subject}</strong></p>
        <p><span className="text-faint">Preview: </span><span className="text-muted">{t.preview}</span></p>
      </div>
      <div className="bg-page p-4 sm:p-6">
        <div className="mx-auto max-w-[480px] bg-white rounded-xl border border-line overflow-hidden">
          <div className="px-6 py-4 flex items-center gap-2 border-b border-line"><LogoMark size={22} /><span className="font-[800] text-[15px] tracking-[-0.01em]" style={{ fontFamily: "Plus Jakarta Sans" }}>Ascent Ethical</span></div>
          <div className="px-6 py-6 flex flex-col gap-3.5">
            <h3 className="text-[22px] font-semibold tracking-[-0.01em] leading-tight">{t.heading}</h3>
            {t.body.map((b) => <p key={b} className="text-[15px] leading-[23px] text-body">{b}</p>)}
            {t.highlight && <p className="text-3xl font-semibold tracking-[0.04em] text-navy">{t.highlight}</p>}
            {t.receipt && (
              <div className="rounded-lg border border-line divide-y divide-line text-sm">
                {t.receipt.map(([a, b], i) => <div key={a} className={i === t.receipt!.length - 1 ? "flex justify-between px-3 py-2 font-semibold" : "flex justify-between px-3 py-2"}><span>{a}</span><span>{b}</span></div>)}
              </div>
            )}
            <span className="self-start mt-1 inline-flex h-11 items-center px-5 rounded-[10px] bg-navy text-white font-semibold text-[15px]">{t.button}</span>
            <div className="mt-3 pt-4 border-t border-line flex items-center gap-2.5"><Avatar name="Sarah Ahmed" color="#6D5BD0" size={34} /><div><p className="text-sm font-semibold">Sarah Ahmed</p><p className="text-xs text-muted">Your case manager</p></div></div>
          </div>
          <p className="px-6 py-3 bg-[#FAFAFC] text-[11px] text-faint border-t border-line">Ascent Ethical Ltd · You’re getting this because you’re a client. · Email settings</p>
        </div>
      </div>
    </div>
  );
}
