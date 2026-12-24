import { test } from "node:test";
import assert from "node:assert/strict";
import { esc, renderEmail } from "../lib/email-layout.ts";

test("emails escape what visitors type", () => {
  assert.equal(esc(`<script>"x" & 'y'</script>`), "&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;");
  const { html, text } = renderEmail({ preview: "p", heading: "Hi <b>", paragraphs: ["One"], rows: [["Group", "<img src=x>"], ["Empty", ""]], button: { label: "Go", href: "https://x.test/?a=1&b=2" }, test: true });
  assert.ok(!html.includes("<img src=x>"));
  assert.ok(html.includes("&lt;img src=x&gt;"));
  assert.ok(html.includes("Test email"));
  assert.ok(!text.includes("Empty"));
  assert.ok(text.includes("Go: https://x.test/?a=1&b=2"));
});
