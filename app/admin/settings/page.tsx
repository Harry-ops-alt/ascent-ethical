"use client";
import Link from "next/link";
import { Pin } from "lucide-react";
import { PageHead, cx } from "@/components/ui";
import { SettingIcon } from "@/components/setting-icon";
import { useRole } from "@/lib/role";
import { asStaff } from "@/lib/permissions";
import { usePins } from "@/lib/pins";
import { settingGroups, settingHref } from "@/lib/settings-registry";

const dot = { ok: "bg-ok", warn: "bg-warn", bad: "bg-bad", info: "bg-info", mute: "bg-faint", purple: "bg-purple", coral: "bg-coral" } as Record<string, string>;
const txt = { ok: "text-ok", warn: "text-warn", bad: "text-bad", info: "text-info", mute: "text-muted", purple: "text-purple", coral: "text-coral-ink" } as Record<string, string>;

export default function SettingsHub() {
  const staff = asStaff(useRole().role);
  const { isPinned, toggle } = usePins();
  const groups = settingGroups.map((g) => ({ ...g, items: g.items.filter((i) => i.roles.includes(staff)) })).filter((g) => g.items.length);
  return (
    <>
      <PageHead title="Settings" sub="Everything you set up once or change a few times a year. Daily work stays in the menu. Pin the ones you use often to your shortcuts." />
      {groups.map((g) => (
        <section key={g.title} className="bg-white border border-line rounded-card shadow-card px-4 sm:px-5 pt-4 pb-2">
          <h2 className="text-[15px] font-semibold mb-1">{g.title}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-x-6">
            {g.items.map((it) => {
              const pinned = isPinned(it.key);
              return (
                <div key={it.key} className="relative flex gap-3 py-3.5 pr-8">
                  <span className="size-10 flex-none rounded-[10px] bg-tint flex items-center justify-center"><SettingIcon name={it.icon} className="size-[18px] text-navy" /></span>
                  <span className="min-w-0 flex flex-col gap-0.5">
                    <Link href={settingHref(it)} className="font-semibold text-navy hover:underline underline-offset-2 after:absolute after:inset-0">{it.title}</Link>
                    <span className="text-[13px] text-muted leading-[19px]">{it.desc}</span>
                    {it.status && <span className={cx("mt-1 inline-flex items-start gap-1.5 text-[13px] font-semibold", txt[it.status.tone])}><span className={cx("mt-[7px] size-1.5 rounded-full flex-none", dot[it.status.tone])} />{it.status.text}</span>}
                  </span>
                  <button type="button" onClick={() => toggle(it.key)} aria-pressed={pinned} aria-label={pinned ? `Unpin ${it.title}` : `Pin ${it.title} to shortcuts`} title={pinned ? "Unpin from shortcuts" : "Pin to shortcuts"}
                    className={cx("absolute right-0 top-3 z-10 size-8 rounded-lg flex items-center justify-center", pinned ? "text-navy bg-tint" : "text-faint hover:text-navy hover:bg-soft")}>
                    <Pin className={cx("size-4", pinned && "fill-current")} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
