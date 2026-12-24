/** Our branded email layout, as plain HTML that works in Gmail and Outlook. Pure, so it can be tested. */
export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export type EmailParts = {
  preview: string;
  heading: string;
  paragraphs: string[];
  rows?: [string, string][];
  button?: { label: string; href: string };
  footer?: string;
  /** Staging and test sends are labelled so nobody mistakes them for real ones. */
  test?: boolean;
};

export function renderEmail(p: EmailParts): { html: string; text: string } {
  const rows = (p.rows ?? []).filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:6px 0;color:#6B7085;font-size:14px;width:150px;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;color:#1B1D2A;font-size:14px;white-space:pre-line">${esc(v)}</td></tr>`).join("");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(p.heading)}</title></head>
<body style="margin:0;background:#F7F8FA;font-family:'IBM Plex Sans',Arial,sans-serif">
<span style="display:none;max-height:0;overflow:hidden">${esc(p.preview)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F8FA;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #E6E8EF;border-radius:12px">
${p.test ? `<tr><td style="background:#FEF3C7;color:#92400E;font-size:12px;padding:8px 24px;border-radius:12px 12px 0 0">Test email from the Ascent Ethical staging site</td></tr>` : ""}
<tr><td style="padding:24px 24px 0"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#231B5C;border-radius:8px;width:32px;height:32px;text-align:center;color:#fff;font-weight:800;font-size:18px">A</td><td style="padding-left:10px;font-weight:800;color:#1E1850;font-size:18px">Ascent <span style="font-weight:600;font-size:11px;letter-spacing:3px">ETHICAL</span></td></tr></table></td></tr>
<tr><td style="padding:20px 24px 8px"><h1 style="margin:0;font-size:22px;line-height:30px;color:#1B1D2A">${esc(p.heading)}</h1></td></tr>
${p.paragraphs.map((t) => `<tr><td style="padding:6px 24px;font-size:15px;line-height:24px;color:#4B5065">${esc(t)}</td></tr>`).join("")}
${rows ? `<tr><td style="padding:12px 24px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E6E8EF;border-bottom:1px solid #E6E8EF">${rows}</table></td></tr>` : ""}
${p.button ? `<tr><td style="padding:16px 24px 8px"><a href="${esc(p.button.href)}" style="display:inline-block;background:#1E1850;color:#fff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 20px;border-radius:10px">${esc(p.button.label)}</a></td></tr>` : ""}
<tr><td style="padding:20px 24px 24px;font-size:12px;line-height:18px;color:#8A8FA3">${esc(p.footer ?? "Ascent Ethical · Helping UK charities get registered")}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [p.test ? "[Test email from the Ascent Ethical staging site]" : "", p.heading, "", ...p.paragraphs, "", ...(p.rows ?? []).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), p.button ? `\n${p.button.label}: ${p.button.href}` : "", "", p.footer ?? "Ascent Ethical"].filter((x) => x !== undefined).join("\n").trim();
  return { html, text };
}
