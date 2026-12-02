/* On-the-spot permissions — who may refund or write off at the counter WITHOUT
   a manager, and for which catalogs.

   The role (Settings → Roles → At the counter) still decides whether someone
   can refund or write off at all: "off" hides the button, "request" asks a
   manager. This decides the third thing, per PERSON rather than per role,
   because trust is personal: the senior cashier at the fort gate may refund
   day passes on the spot while the new one on the same role asks.

   Rules:
   1. A grant is per person and per action ("refund" | "writeOff").
   2. On, it covers every catalog or a chosen list, optionally up to an amount
      per refund / write-off. Anything outside it becomes a request, as before.
   3. A person with no grant record follows their role: a role set to "direct"
      keeps working exactly as it did. The first change here takes over.
   4. Every change is recorded — who, when, what — and the latest is shown.

   Contract for the backend lane: SpotGrant, SpotGrantChange and the calls
   below. */
import { useSyncExternalStore } from "react";
import { createResource, ok } from "./client";
import type { CounterActionMode, ID, ISODateTime, Minor } from "./types";

export type SpotAction = "refund" | "writeOff";

export interface SpotGrant {
  id: ID;
  staffId: ID;
  action: SpotAction;
  enabled: boolean;
  /** "all" = every catalog, now and later; otherwise the chosen catalogs. */
  productIds: "all" | ID[];
  /** Per refund / write-off. Null = no cap beyond what is owed or paid. */
  maxAmount: Minor | null;
  changedBy: string;
  changedAt: ISODateTime;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

/** One line of the audit trail. */
export interface SpotGrantChange {
  id: ID;
  staffId: ID;
  action: SpotAction;
  /** Plain words: "Turned on", "Added Bowling Lanes", "Cap set to ৳2,000". */
  what: string;
  who: string;
  at: ISODateTime;
}

const grants = createResource<SpotGrant>("spotGrants", "On-the-spot permission", {});
const changes = createResource<SpotGrantChange>("spotGrantChanges", "Permission change", {});

let version = 0;
const listeners = new Set<() => void>();
const touch = () => {
  version += 1;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
/** Re-renders the caller whenever any grant changes. */
export const useSpotGrantVersion = (): number => useSyncExternalStore(subscribe, () => version, () => 0);

export const peekSpotGrants = (): SpotGrant[] => grants.peek();
export const spotGrantFor = (staffId: ID, action: SpotAction): SpotGrant | null =>
  grants.peek().find((g) => g.staffId === staffId && g.action === action) ?? null;
export const spotGrantChanges = (staffId?: ID, action?: SpotAction): SpotGrantChange[] =>
  changes
    .peek()
    .filter((c) => (!staffId || c.staffId === staffId) && (!action || c.action === action))
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

export interface SpotGrantPatch {
  enabled?: boolean;
  productIds?: "all" | ID[];
  maxAmount?: Minor | null;
}

/** Turn someone on or off, change their catalogs or cap. `what` is the
 *  audit line, written by the screen in the reader's words. */
export async function setSpotGrant(staffId: ID, action: SpotAction, patch: SpotGrantPatch, who: string, what: string) {
  const now = new Date().toISOString();
  const cur = spotGrantFor(staffId, action);
  const next = cur
    ? await grants.update(cur.id, { ...patch, changedBy: who, changedAt: now })
    : ok(
        grants.insert({
          staffId,
          action,
          enabled: patch.enabled ?? false,
          productIds: patch.productIds ?? "all",
          maxAmount: patch.maxAmount ?? null,
          changedBy: who,
          changedAt: now,
        } as Omit<SpotGrant, "id">),
      );
  changes.insert({ staffId, action, what, who, at: now } as Omit<SpotGrantChange, "id">);
  touch();
  return next;
}

/**
 * The one question every counter flow asks: may this person do this, here,
 * without a manager?
 *
 * - The role says "off" → "off" (no button).
 * - They have a grant → on and covering every catalog involved and within the
 *   cap → "direct"; otherwise "request".
 * - No grant yet → whatever the role says (the behaviour before this existed).
 *
 * `productIds` are the catalogs the sale involves; empty means unknown, which
 * only an "all catalogs" grant covers.
 */
export function spotMode(
  args: { staffId: ID | null; roleMode: CounterActionMode; action: SpotAction; productIds?: ID[]; amount?: Minor },
): CounterActionMode {
  const { staffId, roleMode, action, productIds = [], amount } = args;
  if (roleMode === "off") return "off";
  const g = staffId ? spotGrantFor(staffId, action) : null;
  if (!g) return roleMode;
  if (!g.enabled) return "request";
  const covered = g.productIds === "all" || (productIds.length > 0 && productIds.every((p) => (g.productIds as ID[]).includes(p)));
  if (!covered) return "request";
  if (g.maxAmount != null && amount != null && amount > g.maxAmount) return "request";
  return "direct";
}

/** What the settings screen shows for a person: their grant, or what their
 *  role gives them when they have none yet. */
export function effectiveGrant(staffId: ID, action: SpotAction, roleMode: CounterActionMode): {
  enabled: boolean;
  productIds: "all" | ID[];
  maxAmount: Minor | null;
  /** "grant" = set here; "role" = inherited, nothing set here yet. */
  source: "grant" | "role";
  changedBy?: string;
  changedAt?: ISODateTime;
} {
  const g = spotGrantFor(staffId, action);
  if (g) return { enabled: g.enabled, productIds: g.productIds, maxAmount: g.maxAmount, source: "grant", changedBy: g.changedBy, changedAt: g.changedAt };
  return { enabled: roleMode === "direct", productIds: "all", maxAmount: null, source: "role" };
}
