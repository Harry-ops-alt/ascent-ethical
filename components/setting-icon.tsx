import { Archive, Bell, Building2, Check, Clock, Eye, File, Gift, Handshake, List, Mail, Plug, Scale, Shield, Sparkles, Tag, User, Users, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = { archive: Archive, bell: Bell, building: Building2, check: Check, clock: Clock, eye: Eye, file: File, gift: Gift, handshake: Handshake, list: List, mail: Mail, plug: Plug, scale: Scale, shield: Shield, sparkles: Sparkles, tag: Tag, user: User, users: Users };

export function SettingIcon({ name, className }: { name: string; className?: string }) {
  const I = icons[name] ?? File;
  return <I className={className} />;
}
