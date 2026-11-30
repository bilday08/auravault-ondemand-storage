import type { QuoteInput } from "./engine";
import type { DurationUnit, Packing, PlanCode, Segment, Transport } from "./config";
import { STORAGE_PLANS } from "./config";

export const DEFAULT_QUOTE: Record<Segment, QuoteInput> = {
  student: {
    segment: "student",
    plan: "M",
    quantity: 5,
    durationUnit: "week",
    durationQty: 2,
    packing: "self",
    transport: "pooled",
    floors: 1,
  },
  renovation: {
    segment: "renovation",
    plan: "M",
    quantity: 8,
    durationUnit: "month",
    durationQty: 2,
    packing: "full",
    transport: "pooled",
    floors: 1,
    renovationPayment: "first_period",
  },
};

export function quoteToParams(q: QuoteInput) {
  const p = new URLSearchParams({
    segment: q.segment,
    plan: q.plan,
    qty: String(q.quantity),
    unit: q.durationUnit,
    dur: String(q.durationQty),
    packing: q.packing,
    transport: q.transport,
    floors: String(q.floors ?? 1),
  });
  if (q.mediumFurniture) p.set("fm", String(q.mediumFurniture));
  if (q.largeFurniture) p.set("fl", String(q.largeFurniture));
  if (q.groupBooking) p.set("group", "1");
  return p.toString();
}

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function quoteFromParams(sp: SP): QuoteInput | null {
  const segment = one(sp.segment);
  if (segment !== "student" && segment !== "renovation") return null;
  const base = DEFAULT_QUOTE[segment];
  const plan = one(sp.plan) as PlanCode | undefined;
  const validPlan = plan && plan in STORAGE_PLANS && STORAGE_PLANS[plan].segments.includes(segment) ? plan : base.plan;
  const unit = one(sp.unit);
  return {
    ...base,
    plan: validPlan,
    quantity: Number(one(sp.qty)) || base.quantity,
    durationUnit: unit === "week" || unit === "month" ? (unit as DurationUnit) : base.durationUnit,
    durationQty: Number(one(sp.dur)) || base.durationQty,
    packing: (one(sp.packing) === "full" ? "full" : one(sp.packing) === "self" ? "self" : base.packing) as Packing,
    transport: (one(sp.transport) === "express" ? "express" : "pooled") as Transport,
    floors: Number(one(sp.floors)) || 1,
    mediumFurniture: Number(one(sp.fm)) || 0,
    largeFurniture: Number(one(sp.fl)) || 0,
    groupBooking: one(sp.group) === "1",
  };
}
