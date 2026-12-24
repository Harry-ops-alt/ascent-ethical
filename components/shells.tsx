"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  MonitorSmartphone, Sparkles, Columns3, MessageSquareText, Briefcase, Inbox, ShieldCheck,
  FileText, BarChart3, Users, UserCog, Settings, Menu, X, Home, FileEdit, Folder, MessageCircle,
  LayoutGrid, CreditCard, UserRound, LogOut, HelpCircle,
} from "lucide-react";
import { Avatar, LogoMark, Wordmark, cx } from "./ui";
import { useRole } from "@/lib/role";
import { CommandBar } from "./assist-ui";
import { areaForPath, asStaff, areaLabels } from "@/lib/permissions";
import { useCanOpen } from "@/lib/use-access";
import { usePins } from "@/lib/pins";
import { settingByKey, settingHref } from "@/lib/settings-registry";
import { SettingIcon } from "./setting-icon";
import { SignOut } from "./sign-out";
import { badgeFor, useCounts } from "./counts";
import { useSession } from "./session-provider";
import { Lock } from "lucide-react";

type NavItem = { label: string; href: string; icon: typeof Home; badge?: string; exact?: boolean };

function isActive(path: string, item: NavItem) {
  return item.exact ? path === item.href : path === item.href || path.startsWith(item.href + "/");
}

/* ======================= ADMIN ======================= */
const adminGroups: { title: string; items: NavItem[] }[] = [
  { title: "You", items: [
    { label: "My desk", href: "/admin", icon: MonitorSmartphone, exact: true },
    { label: "Assist", href: "/admin/assist", icon: Sparkles },
  ] },
  { title: "Work", items: [
    { label: "Pipeline", href: "/admin/pipeline", icon: Columns3 },
    { label: "Enquiries", href: "/admin/enquiries", icon: MessageSquareText, badge: "3" },
    { label: "Applications", href: "/admin/applications", icon: Briefcase },
    { label: "Inbox", href: "/admin/inbox", icon: Inbox, badge: "4" },
    { label: "Compliance", href: "/admin/compliance", icon: ShieldCheck, badge: "3" },
  ] },
  { title: "Business", items: [
    { label: "Quotes", href: "/admin/quotes", icon: FileText },
    { label: "Finance", href: "/admin/finance", icon: BarChart3 },
    { label: "Partners", href: "/admin/partners", icon: Users },
  ] },
  { title: "Admin", items: [
    { label: "Users and roles", href: "/admin/users", icon: UserCog },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ] },
];

function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { role } = useRole();
  const staff = asStaff(role);
  const can = useCanOpen();
  const groups = adminGroups
    .map((g) => ({ ...g, items: g.items.filter((it) => can(areaForPath(it.href))) }))
    .filter((g) => g.items.length > 0);
  const { pins } = usePins();
  const counts = useCounts();
  const shortcuts = pins.map(settingByKey).filter((x) => x && x.roles.includes(staff)).map((x) => x!);
  return (
    <nav aria-label="Admin" className="flex flex-col gap-px">
      {shortcuts.length > 0 && (
        <div className="order-1">
          <p className="mx-2.5 mt-3.5 mb-1 text-[11px] font-semibold uppercase tracking-[.08em] text-faint">Shortcuts</p>
          {shortcuts.map((it) => {
            const href = settingHref(it);
            const on = path === href.split("#")[0];
            return (
              <Link key={it.key} href={href} onClick={onNavigate} aria-current={on ? "page" : undefined}
                className={cx("flex items-center gap-2.5 px-2.5 py-[7px] rounded-lg text-sm", on ? "bg-tint text-navy font-semibold" : "text-body font-medium hover:bg-soft")}>
                <SettingIcon name={it.icon} className="size-[18px]" /><span className="flex-1 truncate">{it.title}</span>
              </Link>
            );
          })}
        </div>
      )}
      {groups.map((g) => (
        <div key={g.title} className={g.title === "You" ? "order-0" : "order-2"}>
          <p className="mx-2.5 mt-3.5 mb-1 text-[11px] font-semibold uppercase tracking-[.08em] text-faint">{g.title}</p>
          {g.items.map((it) => {
            const on = isActive(path, it);
            const Icon = it.icon;
            return (
              <Link key={it.href} href={it.href} onClick={onNavigate} aria-current={on ? "page" : undefined}
                className={cx("flex items-center gap-2.5 px-2.5 py-[7px] rounded-lg text-sm", on ? "bg-tint text-navy font-semibold" : "text-body font-medium hover:bg-soft")}>
                <Icon className="size-[18px]" strokeWidth={1.8} />
                {it.label}
                {badgeFor(counts, it.href, it.badge) && <span className={cx("ml-auto rounded-full px-1.5 text-[11px] font-semibold leading-[18px]", on ? "bg-navy text-white" : counts && it.href === "/admin/inbox" ? "bg-coral text-white" : "bg-soft text-body")}>{badgeFor(counts, it.href, it.badge)}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function NoAccess({ what }: { what: string }) {
  return (
    <section className="bg-white border border-line rounded-card shadow-card p-8 flex flex-col items-center text-center gap-3 max-w-[520px] mx-auto mt-10">
      <span className="size-11 rounded-full bg-soft flex items-center justify-center"><Lock className="size-5 text-muted" /></span>
      <h1 className="text-xl font-semibold">You don&apos;t have access to {what}</h1>
      <p className="text-sm text-muted">Your role doesn&apos;t include this. If you need it, ask a partner to change your permissions in Users and roles.</p>
      <Link href="/admin" className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold flex items-center">Back to my desk</Link>
    </section>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { person, def, role } = useRole();
  const path = usePathname();
  const area = areaForPath(path);
  const can = useCanOpen();
  const allowed = can(area);
  const [open, setOpen] = useState(false);
  const live = useSession();
  const staff = live ? { name: person.name, color: person.color, title: def.label } : def.area === "admin" ? person : { name: "Harun", color: "#1E1850", title: "Super Admin" };
  return (
    <div className="min-h-screen flex bg-page">
      <aside className="hidden lg:flex w-[236px] flex-none flex-col gap-1.5 bg-white border-r border-line px-3 py-4 sticky top-0 h-screen overflow-y-auto">
        <Link href="/admin" className="flex items-center gap-2.5 px-2 pb-2"><LogoMark size={28} /><Wordmark sub="Admin workspace" /></Link>
        <AdminNav />
        <SignOut className="mt-auto" />
        <div className="flex items-center gap-2.5 px-2 pt-3 border-t border-line">
          <Avatar name={staff.name} color={staff.color} size={32} />
          <span className="text-[13px] leading-[17px]"><span className="block font-semibold">{staff.name}</span><span className="text-faint">{staff.title}</span></span>
        </div>
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 flex items-center gap-2.5 bg-white border-b border-line px-4 h-14">
          <LogoMark size={28} /><Wordmark />
          <button aria-label="Ask Assist or search" onClick={() => window.dispatchEvent(new Event("open-command"))} className="ml-auto size-10 rounded-[10px] border border-line flex items-center justify-center"><Sparkles className="size-5 text-purple" /></button>
          <button aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="size-10 rounded-[10px] border border-line flex items-center justify-center"><Menu className="size-5" /></button>
        </header>
        {open && (
          <div className="lg:hidden fixed inset-0 z-50 bg-ink/40" onClick={() => setOpen(false)}>
            <div className="absolute right-0 top-0 bottom-0 w-[86%] max-w-sm bg-white p-4 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between"><Wordmark sub="Admin workspace" /><button aria-label="Close menu" onClick={() => setOpen(false)} className="p-2"><X className="size-5" /></button></div>
              <AdminNav onNavigate={() => setOpen(false)} />
            </div>
          </div>
        )}
        <CommandBar />
        <main className="flex-1 min-w-0 px-4 py-5 sm:px-8 sm:py-7 flex flex-col gap-5 max-w-[1440px] w-full mx-auto">{allowed ? children : <NoAccess what={areaLabels[area]} />}</main>
      </div>
    </div>
  );
}

/* ======================= CLIENT PORTAL ======================= */
const clientAll: (NavItem & { roles?: string[]; tab?: boolean; extra?: boolean })[] = [
  { label: "My desk", href: "/portal", icon: Home, exact: true, tab: true },
  { label: "Your application", href: "/portal/application", icon: FileEdit, tab: true, roles: ["owner", "contributor", "viewer"] },
  { label: "Services", href: "/portal/services", icon: LayoutGrid, extra: true, roles: ["owner", "contributor", "viewer"] },
  { label: "Documents", href: "/portal/documents", icon: Folder, tab: true, roles: ["owner", "contributor", "viewer"] },
  { label: "Messages", href: "/portal/messages", icon: MessageCircle, tab: true, badge: "1", roles: ["owner", "contributor", "trustee"] },
  { label: "Team", href: "/portal/team", icon: Users, extra: true, roles: ["owner", "contributor", "viewer"] },
  { label: "Payments", href: "/portal/payments", icon: CreditCard, extra: true, roles: ["owner"] },
];

export function ClientShell({ children, title, live }: { children: ReactNode; title?: string; live?: { orgName: string; manager: string | null } }) {
  const path = usePathname();
  const { role: rawRole, person } = useRole();
  const role = ["owner", "contributor", "trustee", "viewer"].includes(rawRole) ? rawRole : "owner";
  const [open, setOpen] = useState(false);
  const counts = useCounts();
  const items = clientAll.filter((i) => !i.roles || i.roles.includes(role)).map((i) => ({ ...i, badge: badgeFor(counts, i.href, i.badge) }));
  const blocked = clientAll.find((i) => i.roles && !i.roles.includes(role) && isActive(path, i));
  const tabs = items.filter((i) => i.tab).slice(0, 4);
  const extras = items.filter((i) => i.extra);
  const client = ["owner", "contributor", "trustee", "viewer"].includes(role) ? person : { name: "Amina Khan", color: "#C2410C" };
  return (
    <div className="min-h-screen flex bg-page">
      <aside className="hidden lg:flex w-[248px] flex-none flex-col gap-6 bg-white border-r border-line px-3.5 py-5 sticky top-0 h-screen overflow-y-auto">
        <Link href="/portal" className="flex items-center gap-2.5 px-1.5"><LogoMark /><Wordmark sub={live?.orgName ?? "Northside Community Food Bank"} /></Link>
        <nav aria-label="Portal" className="flex flex-col gap-0.5">
          {items.map((it) => {
            const on = isActive(path, it);
            const Icon = it.icon;
            return (
              <Link key={it.href} href={it.href} aria-current={on ? "page" : undefined}
                className={cx("flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm", on ? "bg-tint text-navy font-semibold" : "text-body font-medium hover:bg-soft")}>
                <Icon className="size-5" strokeWidth={1.8} />{it.label}
                {it.badge && !on && <span className="ml-auto rounded-full bg-coral text-white px-1.5 text-[11px] font-semibold leading-[18px]">{it.badge}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-card bg-page border border-line p-3.5 flex flex-col gap-2">
          {live && !live.manager ? <span className="text-[13px] text-muted">Your case manager will be named here.</span> : <>
          <div className="flex items-center gap-2.5"><Avatar name={live?.manager ?? "Sarah Ahmed"} color="#6D5BD0" size={32} />
            <span className="text-[13px] leading-[17px]"><strong className="block">{live?.manager ?? "Sarah Ahmed"}</strong><span className="text-faint">Your case manager</span></span></div>
          <Link href="/portal/messages" className="text-[13px] font-semibold text-navy">Message {(live?.manager ?? "Sarah").split(" ")[0]} →</Link></>}
        </div>
        <div className="flex items-center gap-2.5 px-1.5 pt-3 border-t border-line text-sm">
          <Avatar name={client.name} color={client.color} size={32} />
          <span className="leading-[18px]"><span className="block font-semibold">{client.name}</span><Link href="/portal/account" className="text-[13px] text-navy">Your account</Link></span>
        </div>
        <SignOut />
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 flex items-center gap-2.5 bg-white border-b border-line px-4 h-14">
          <LogoMark size={28} /><span className="font-semibold text-[17px] flex-1 truncate">{title ?? items.find((i) => isActive(path, i))?.label ?? live?.orgName ?? "Northside"}</span>
          <button aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="size-10 rounded-[10px] border border-line flex items-center justify-center"><Menu className="size-5" /></button>
        </header>
        {open && (
          <div className="lg:hidden fixed inset-0 z-50 bg-ink/40" onClick={() => setOpen(false)}>
            <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-white p-4 pb-8" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-2"><span className="font-semibold">Menu</span><button aria-label="Close menu" onClick={() => setOpen(false)} className="p-2"><X className="size-5" /></button></div>
              {[...extras, { label: "Your account", href: "/portal/account", icon: UserRound }, { label: "Ask Assist", href: "/portal/assist", icon: Sparkles }, { label: "Help", href: "/portal/messages", icon: HelpCircle }, ...(live ? [] : [{ label: "Sign out", href: "/sign-in", icon: LogOut }])].map((it) => {
                const Icon = it.icon;
                return <Link key={it.label} href={it.href} onClick={() => setOpen(false)} className="flex items-center gap-3.5 px-1 py-3.5 border-b border-line font-medium"><Icon className="size-[22px]" strokeWidth={1.8} />{it.label}</Link>;
              })}
              {live && <SignOut className="pt-2" />}
            </div>
          </div>
        )}
        <main className="flex-1 min-w-0 px-4 pt-4 pb-28 lg:pb-14 sm:px-8 lg:px-10 lg:pt-8 flex flex-col gap-5 max-w-[1100px] w-full">{blocked ? (
          <section className="bg-white border border-line rounded-card shadow-card p-8 flex flex-col items-center text-center gap-3 max-w-[480px] mx-auto mt-6">
            <span className="size-11 rounded-full bg-soft flex items-center justify-center"><Lock className="size-5 text-muted" /></span>
            <h1 className="text-xl font-semibold">{blocked.label} isn&apos;t part of your role</h1>
            <p className="text-sm text-muted">{role === "trustee" ? "As a trustee you can complete your checklist, follow progress and message the case manager." : "Ask the lead contact if you need access."}</p>
            <Link href="/portal" className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold flex items-center">Back to my desk</Link>
          </section>
        ) : children}</main>
        <nav aria-label="Portal" className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-line shadow-[0_-2px_10px_rgba(30,24,80,.06)] flex justify-around px-1 pt-1.5 pb-3">
          {tabs.map((it) => {
            const on = isActive(path, it);
            const Icon = it.icon;
            return (
              <Link key={it.href} href={it.href} aria-current={on ? "page" : undefined} className={cx("relative flex flex-col items-center gap-0.5 min-w-[64px] py-1 text-[11px]", on ? "text-navy font-semibold" : "text-muted font-medium")}>
                <Icon className="size-[22px]" strokeWidth={on ? 2.4 : 1.8} />{it.label === "Your application" ? "Application" : it.label}
                {it.badge && !on && <span className="absolute top-0 left-1/2 ml-1.5 rounded-full bg-coral text-white px-1.5 text-[10px] font-semibold leading-4">{it.badge}</span>}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

/* ======================= PARTNER ======================= */
export function PartnerShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const nav = [{ l: "Dashboard", h: "/partner" }, { l: "Referrals", h: "/partner#referrals" }, { l: "Payouts", h: "/partner#payouts" }, { l: "Resources", h: "/partner#resources" }];
  return (
    <div className="min-h-screen bg-page">
      <header className="bg-white border-b border-line">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 flex items-center gap-8 h-14">
          <Link href="/partner" className="flex items-center gap-2.5"><LogoMark size={28} /><span className="font-brand font-extrabold text-[15px] tracking-[-0.02em]">Ascent Ethical <span className="font-medium text-faint">Partners</span></span></Link>
          <nav aria-label="Partner" className="hidden md:flex gap-6 h-full">
            {nav.map((n, i) => <Link key={n.l} href={n.h} aria-current={i === 0 && path === "/partner" ? "page" : undefined} className={cx("flex items-center text-sm", i === 0 ? "font-semibold text-ink shadow-[inset_0_-2px_0_#1E1850]" : "font-medium text-muted")}>{n.l}</Link>)}
          </nav>
          <div className="ml-auto flex items-center gap-2.5"><span className="hidden md:inline text-[13px] text-muted">Leeds Community Accountants</span><Avatar name="Joseph Kerr" color="#C2410C" size={32} /></div>
        </div>
      </header>
      <main className="max-w-[1200px] mx-auto px-4 py-6 sm:px-8 sm:py-8 flex flex-col gap-5">{children}</main>
    </div>
  );
}
