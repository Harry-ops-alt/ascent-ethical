/** Application stages, in order, with plain labels and service-level targets. Pure, so it can be tested. */
export type AppStage = "quote" | "intake" | "documents" | "trustees" | "drafting" | "compliance" | "submitted" | "registered" | "refused" | "withdrawn";

export const stageOrder: AppStage[] = ["quote", "intake", "documents", "trustees", "drafting", "compliance", "submitted", "registered"];
export const closedStages: AppStage[] = ["registered", "refused", "withdrawn"];

const info: Record<AppStage, { label: string; colour: string; who: string }> = {
  quote: { label: "Quote and deposit", colour: "#8A8FA3", who: "client" },
  intake: { label: "Intake", colour: "#8A8FA3", who: "client" },
  documents: { label: "Documents", colour: "#2F6FDB", who: "client" },
  trustees: { label: "Trustees", colour: "#C9A227", who: "client" },
  drafting: { label: "Drafting", colour: "#6D5BD0", who: "us" },
  compliance: { label: "Compliance", colour: "#EE6A4C", who: "us" },
  submitted: { label: "With regulator", colour: "#1E7A4F", who: "regulator" },
  registered: { label: "Registered", colour: "#1E7A4F", who: "done" },
  refused: { label: "Refused", colour: "#B42318", who: "done" },
  withdrawn: { label: "Withdrawn", colour: "#8A8FA3", who: "done" },
};
export const stageInfo = (s: AppStage) => info[s];

/**
 * Days each stage should take before it shows as late. Defaults until Compliance sets the real
 * service levels (decision due before Sprint 3); then they come from Settings.
 */
export const defaultSla: Partial<Record<AppStage, number>> = { quote: 7, intake: 10, documents: 10, trustees: 10, drafting: 5, compliance: 2 };

export function slaFor(stage: AppStage, since: string, now: number, targets = defaultSla): { label: string; tone: "ok" | "warn" | "bad" | "mute"; daysLeft: number | null } {
  const days = Math.floor((now - new Date(since).getTime()) / 86400_000);
  if (stage === "submitted") return { label: `With regulator, day ${days + 1}`, tone: "mute", daysLeft: null };
  if (closedStages.includes(stage)) return { label: info[stage].label, tone: stage === "registered" ? "ok" : "mute", daysLeft: null };
  const target = targets[stage];
  if (!target) return { label: `Day ${days + 1}`, tone: "mute", daysLeft: null };
  const left = target - days;
  if (left < 0) return { label: `${-left} ${-left === 1 ? "day" : "days"} overdue`, tone: "bad", daysLeft: left };
  if (left === 0) return { label: "Due today", tone: "warn", daysLeft: 0 };
  if (left <= 2) return { label: `Due in ${left} ${left === 1 ? "day" : "days"}`, tone: "warn", daysLeft: left };
  return { label: `${left} days left`, tone: "ok", daysLeft: left };
}

export const nextStage = (s: AppStage): AppStage | null => { const i = stageOrder.indexOf(s); return i >= 0 && i < stageOrder.length - 1 ? stageOrder[i + 1]! : null; };
