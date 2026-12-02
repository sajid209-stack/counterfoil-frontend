"use client";

import { listRoles, listStaff, type CounterActionMode, type Role } from "@/lib/api";
import { counterAction, roleCan } from "@/lib/permissions";
import { DEMO_STAFF_ID } from "@/lib/session";
import { spotGrantFor, spotMode, useSpotGrantVersion } from "@/lib/api/spotGrants";
import { writeOffNeedsApproval } from "@/lib/api/writeOffRequests";
import { useApiQuery } from "@/lib/useApi";

/**
 * Who is signed in at this till, and what their role lets them do without a
 * manager — read once, used by both the refund and the discount flows.
 *
 * A cashier and a supervisor tap the same buttons; what happens next (a
 * request that waits, or money that moves right away) depends on the role
 * behind the name. One place reads that role, so the schedule board and
 * check-in never disagree about what Nadia is allowed to do on her own say-so.
 */
export interface Actor {
  loading: boolean;
  /** The signed-in person — on-the-spot permissions are per person. */
  staffId: string | null;
  name: string;
  role: Role | null;
  /** Permitted to refund at all (`orders.refund`). */
  canRefund: boolean;
  /** Minor units; null = unlimited. Meaningless when `canRefund` is false. */
  refundLimit: number | null;
  /** Integer percent of an order's total; null = unlimited. */
  discountLimitPct: number | null;
  /** What this role may do at the counter, set in Settings → Roles:
   *  "off" hides the button, "request" asks a manager, "direct" does it on the
   *  spot. See `counterAction` in lib/permissions. */
  refundMode: CounterActionMode;
  rescheduleMode: CounterActionMode;
  writeOffMode: CounterActionMode;
}

export function useActor(): Actor {
  const staffQ = useApiQuery(() => listStaff({ pageSize: 200 }), []);
  const rolesQ = useApiQuery(() => listRoles({ pageSize: 200 }), []);
  const me = staffQ.data?.data.find((s) => s.id === DEMO_STAFF_ID) ?? null;
  const role = rolesQ.data?.data.find((r) => r.id === me?.roleId) ?? null;
  // A manager changing someone's permissions in OS re-renders the till.
  useSpotGrantVersion();
  return {
    loading: staffQ.loading || rolesQ.loading,
    staffId: me?.id ?? null,
    name: me?.name ?? "Counter",
    role,
    canRefund: role ? roleCan(role, "orders.refund") : false,
    refundLimit: role?.refundLimit ?? null,
    discountLimitPct: role?.discountLimitPct ?? null,
    refundMode: counterAction(role, "refund"),
    rescheduleMode: counterAction(role, "reschedule"),
    writeOffMode: counterAction(role, "writeOff"),
  };
}

/**
 * Can this actor refund this amount themselves, with nobody else asked?
 *
 * Only when the role is set to "direct" — and even then a refund above the
 * role's own limit still becomes a request. "request" and "off" never refund
 * on the spot, whatever the limit says.
 */
export function canRefundDirectly(
  actor: Pick<Actor, "refundMode" | "refundLimit"> & { staffId?: string | null },
  amount: number,
  /** The catalogs the refund touches; a per-person grant may cover only some. */
  productIds?: string[],
): boolean {
  // Set per person in Settings → Refunds & write-offs: that wins over the role.
  if (actor.staffId && spotGrantFor(actor.staffId, "refund")) {
    return spotMode({ staffId: actor.staffId, roleMode: actor.refundMode, action: "refund", productIds, amount }) === "direct";
  }
  if (actor.refundMode !== "direct") return false;
  return actor.refundLimit == null || amount <= actor.refundLimit;
}

/** The same question for a write-off: on the spot, or ask a manager? */
export function canWriteOffDirectly(
  actor: Pick<Actor, "writeOffMode"> & { staffId?: string | null },
  amount: number,
  productIds?: string[],
): boolean {
  if (actor.staffId && spotGrantFor(actor.staffId, "writeOff")) {
    return spotMode({ staffId: actor.staffId, roleMode: actor.writeOffMode, action: "writeOff", productIds, amount }) === "direct";
  }
  return !writeOffNeedsApproval(amount, actor.writeOffMode);
}
