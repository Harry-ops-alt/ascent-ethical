"use client";
import { useEffect } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";

/** The Cal.com calendar, in our colours. The referral code travels with the booking. */
export function CalEmbed({ link, refCode }: { link: string; refCode: string | null }) {
  useEffect(() => {
    (async () => {
      const cal = await getCalApi({ namespace: "consultation" });
      cal("ui", { theme: "light", hideEventTypeDetails: true, layout: "month_view", cssVarsPerTheme: { light: { "cal-brand": "#1E1850" }, dark: { "cal-brand": "#1E1850" } } });
    })();
  }, []);
  return (
    <Cal
      namespace="consultation"
      calLink={link}
      style={{ width: "100%", minHeight: 620, overflow: "auto" }}
      config={{ layout: "month_view", theme: "light", ...(refCode ? { "metadata[ref]": refCode } : {}) }}
    />
  );
}
