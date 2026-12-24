/** Reads a Cal.com webhook body into what we need. Pure, so it can be tested. */
export type CalBooking = {
  event: "created" | "rescheduled" | "cancelled";
  uid: string;
  previousUid: string | null;
  start: string;
  name: string;
  email: string;
  phone?: string;
  orgName?: string;
  about?: string;
  ref: string | null;
  reason?: string;
};

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" ? (v as Obj) : {});
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
/** Booking answers arrive either as plain values or as { value }. */
const answer = (v: unknown): string | undefined => {
  if (typeof v === "string") return str(v);
  const o = obj(v);
  if (typeof o.value === "string") return str(o.value);
  const inner = obj(o.value);
  return str(inner.optionValue) ?? str(inner.value);
};

const events: Record<string, CalBooking["event"]> = { BOOKING_CREATED: "created", BOOKING_RESCHEDULED: "rescheduled", BOOKING_CANCELLED: "cancelled" };

export function readCalBooking(body: unknown): CalBooking | null {
  const b = obj(body);
  const event = events[String(b.triggerEvent)];
  const p = obj(b.payload);
  const uid = str(p.uid);
  if (!event || !uid) return null;
  const responses = obj(p.responses);
  const attendee = obj(Array.isArray(p.attendees) ? p.attendees[0] : undefined);
  const metadata = obj(p.metadata);
  const find = (re: RegExp) => Object.entries(responses).find(([k]) => re.test(k))?.[1];
  const location = obj(obj(responses.location).value);
  const phoneFromLocation = /phone/i.test(String(location.value ?? "")) ? str(location.optionValue) : undefined;
  return {
    event,
    uid,
    previousUid: str(p.rescheduleUid) ?? str(p.fromReschedule) ?? null,
    start: str(p.startTime) ?? new Date().toISOString(),
    name: answer(responses.name) ?? str(attendee.name) ?? "Someone",
    email: answer(responses.email) ?? str(attendee.email) ?? "",
    phone: phoneFromLocation ?? answer(responses.attendeePhoneNumber) ?? str(attendee.phoneNumber),
    orgName: answer(find(/group|charity|organi[sz]ation/i)),
    about: answer(responses.notes) ?? str(p.additionalNotes),
    ref: str(metadata.ref) ?? null,
    reason: str(p.cancellationReason),
  };
}
