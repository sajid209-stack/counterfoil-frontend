"use client";

import { currencySymbol } from "@/lib/region";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Avatar, Notice, RadioGroup, useToast } from "@/components/ui";
import { createRole, updateRole, type CounterActionMode, type Role, type RoleInput, type Staff } from "@/lib/api";
import { ALL_PERMISSIONS, COUNTER_ACTION_MODES, PERMISSION_GROUPS, counterAction, permissionKey, type CounterAction } from "@/lib/permissions";
import { CreateBar, SaveBar, SettingRow, SettingsSection, SuffixInput, Switch, controlCls } from "../../_components/SettingsKit";

interface Draft {
  name: string;
  permissions: string[];
  /** Whole percent as typed; empty is no limit. */
  discount: string;
  /** Major units as typed; empty is no limit. */
  refund: string;
  /** What this role does at the counter. Null means it follows the default for the role. */
  counterRefund: CounterActionMode | null;
  counterReschedule: CounterActionMode | null;
  counterWriteOff: CounterActionMode | null;
}

/** Permissions in registry order, so a toggle off and on again is not a change. */
const ordered = (ps: string[]) => [...ALL_PERMISSIONS.filter((p) => ps.includes(p)), ...ps.filter((p) => !ALL_PERMISSIONS.includes(p))];

const fromRole = (r: Role): Draft => ({
  name: r.name,
  permissions: ordered(r.permissions),
  discount: r.discountLimitPct == null ? "" : String(r.discountLimitPct),
  refund: r.refundLimit == null ? "" : String(r.refundLimit / 100),
  counterRefund: r.counterRefund ?? null,
  counterReschedule: r.counterReschedule ?? null,
  counterWriteOff: r.counterWriteOff ?? null,
});

const BLANK: Draft = { name: "", permissions: [], discount: "", refund: "", counterRefund: null, counterReschedule: null, counterWriteOff: null };
const PCT = /^\d{1,3}$/;
const AMOUNT = /^\d{1,7}(\.\d{1,2})?$/;

/** Losing one of these from your own role can shut you out of this very page. */
const LOCKOUT = new Set(["settings.manage", "staff.manage"]);

/**
 * A role: its name, who holds it, and what it allows — grouped by where the
 * work happens, each permission with a sentence saying what it lets someone do.
 *
 * The limits are not a separate "Limits" card any more. A discount cap means
 * nothing to a role that cannot sell, so it sits directly under Sell at the
 * till and appears only while that is on; the refund cap sits under Refund
 * orders the same way. Empty means no limit, which is what an unlimited
 * toggle beside an amount field was saying with two controls.
 */
export function RoleEditor({
  mode,
  role,
  members,
  isYourRole,
  onSaved,
}: {
  mode: "create" | "edit";
  role?: Role;
  members: Staff[];
  isYourRole: boolean;
  onSaved?: (r: Role) => void;
}) {
  const t = useTranslations("settings");
  const router = useRouter();
  const toast = useToast();
  const initial = useMemo(() => (role ? fromRole(role) : BLANK), [role]);
  const [base, setBase] = useState<Draft | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const saved = base ?? initial;
  const form = draft ?? saved;
  const dirty = !!draft && JSON.stringify(draft) !== JSON.stringify(saved);
  const set = (patch: Partial<Draft>) => setDraft({ ...form, ...patch });
  const has = (p: string) => form.permissions.includes(p);
  /** What the role does now: its own choice, or the default its permissions give it. */
  const effective = (action: CounterAction): CounterActionMode =>
    counterAction(
      { permissions: form.permissions, counterRefund: form.counterRefund ?? undefined, counterReschedule: form.counterReschedule ?? undefined, counterWriteOff: form.counterWriteOff ?? undefined },
      action,
    );
  const toggle = (p: string, on: boolean) =>
    set({ permissions: ordered(on ? [...form.permissions, p] : form.permissions.filter((x) => x !== p)) });

  const discountErr =
    form.discount !== "" && (!PCT.test(form.discount) || Number(form.discount) > 100) ? t("roles.limitInvalidPct") : undefined;
  const refundErr = form.refund !== "" && !AMOUNT.test(form.refund) ? t("roles.limitInvalidAmount") : undefined;
  const nameErr = (mode === "edit" || draft) && !form.name.trim() ? t("roles.nameRequired") : undefined;
  const invalid = !form.name.trim() || !!discountErr || !!refundErr;

  const submit = async () => {
    setSaving(true);
    const input: RoleInput = {
      name: form.name.trim(),
      permissions: form.permissions,
      discountLimitPct: form.discount === "" ? null : Number(form.discount),
      refundLimit: form.refund === "" ? null : Math.round(Number(form.refund) * 100),
      // Only a choice somebody made is stored; the rest keeps following the role.
      ...(form.counterRefund ? { counterRefund: form.counterRefund } : {}),
      ...(form.counterReschedule ? { counterReschedule: form.counterReschedule } : {}),
      ...(form.counterWriteOff ? { counterWriteOff: form.counterWriteOff } : {}),
    };
    const res = mode === "create" ? await createRole(input) : await updateRole(role!.id, input);
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error.message);
      return;
    }
    if (mode === "create") {
      toast.success(t("roles.created"));
      router.push(`/settings/roles/${res.data.id}`);
      return;
    }
    setBase(fromRole(res.data));
    setDraft(null);
    onSaved?.(res.data);
    toast.success(t("common.changesSaved"));
  };

  return (
    <div className="flex flex-col gap-section pb-hero">
      <SettingsSection title={t("roles.sectionRole")} description={t("roles.sectionRoleDesc")}>
        <SettingRow label={t("common.name")} error={nameErr}>
          {({ id, describedBy }) => (
            <input
              id={id}
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder={t("roles.namePlaceholder")}
              autoComplete="off"
              aria-invalid={!!nameErr || undefined}
              aria-describedby={describedBy}
              className={controlCls(!!nameErr)}
            />
          )}
        </SettingRow>
        {mode === "edit" && (
          <SettingRow
            label={t("roles.membersLabel")}
            description={members.length === 0 ? t("roles.membersNone") : undefined}
            labelFor={false}
          >
            {() =>
              members.length > 0 ? (
                <ul className="flex flex-wrap gap-tight sm:justify-end">
                  {members.slice(0, 6).map((m) => (
                    <li key={m.id}>
                      <Link
                        href={`/settings/team/${m.id}`}
                        className="inline-flex min-h-11 items-center gap-tight rounded-full bg-muted-wash py-inline pl-inline pr-comfortable text-sm text-fg transition-colors duration-quick hover:bg-muted-wash md:min-h-9"
                      >
                        <Avatar name={m.name} size={24} soft />
                        {m.name}
                      </Link>
                    </li>
                  ))}
                  {members.length > 6 && (
                    <li className="inline-flex min-h-9 items-center text-sm text-muted">
                      {t("roles.membersMore", { count: members.length - 6 })}
                    </li>
                  )}
                </ul>
              ) : null
            }
          </SettingRow>
        )}
      </SettingsSection>

      {PERMISSION_GROUPS.map((g) => (
        <SettingsSection key={g.key} title={t(`permGroup.${g.key}.title`)} description={t(`permGroup.${g.key}.desc`)} divided>
          {g.permissions.map((p) => {
            const k = permissionKey(p);
            const losingOwn = mode === "edit" && isYourRole && LOCKOUT.has(p) && saved.permissions.includes(p) && !has(p);
            return (
              <div key={p}>
                {/* The switch stays at the row's right edge on a phone too. */}
                <SettingRow label={t(`perm.${k}.title`)} description={t(`perm.${k}.desc`)} labelFor={false} trailing>
                  {({ labelId, describedBy }) => (
                    <Switch checked={has(p)} onChange={(on) => toggle(p, on)} labelledBy={labelId} describedBy={describedBy} />
                  )}
                </SettingRow>
                {losingOwn && (
                  <div className="px-card pb-section">
                    <Notice tone="warning" size="sm">
                      {t("roles.selfWarning")}
                    </Notice>
                  </div>
                )}
                {p === "pos.sell" && has(p) && (
                  <SettingRow label={t("roles.discountMax")} description={t("roles.discountDesc")} error={discountErr}>
                    {({ id, describedBy }) => (
                      <SuffixInput
                        id={id}
                        value={form.discount}
                        onChange={(v) => set({ discount: v })}
                        suffix="%"
                        placeholder={t("roles.noLimit")}
                        invalid={!!discountErr}
                        describedBy={describedBy}
                        inputMode="numeric"
                      />
                    )}
                  </SettingRow>
                )}
                {p === "orders.refund" && has(p) && (
                  <SettingRow label={t("roles.refundMax")} description={t("roles.refundDesc")} error={refundErr}>
                    {({ id, describedBy }) => (
                      <SuffixInput
                        id={id}
                        value={form.refund}
                        onChange={(v) => set({ refund: v })}
                        suffix={currencySymbol()}
                        placeholder={t("roles.noLimit")}
                        invalid={!!refundErr}
                        describedBy={describedBy}
                      />
                    )}
                  </SettingRow>
                )}
              </div>
            );
          })}
        </SettingsSection>
      ))}

      <SettingsSection title={t("roles.counterTitle")} description={t("roles.counterDesc")}>
        <SettingRow label={t("roles.counterRefundLabel")} description={form.counterRefund ? t("roles.counterRefundDesc") : t("roles.counterDefault")} layout="stack" labelFor={false}>
          {({ labelId }) => (
            <div className="flex flex-col gap-tight">
              <RadioGroup
                aria-labelledby={labelId}
                value={effective("refund")}
                onChange={(v) => set({ counterRefund: v as CounterActionMode })}
                options={COUNTER_ACTION_MODES.map((m) => ({
                  value: m,
                  label: t(`roles.refund_${m}`),
                  description: t(`roles.refund_${m}_desc`),
                }))}
              />
              <Link href="/settings/refunds?tab=refunds" className="text-sm text-muted underline-offset-4 hover:underline">
                {t("roles.counterSpotHint")}
              </Link>
              {/* The limit belongs to the on-the-spot choice, so it sits under it while that is chosen. */}
              {effective("refund") === "direct" && (
                <div className="rounded-inner bg-subtle p-card">
                  <label htmlFor="counter-refund-limit" className="text-base font-medium text-fg">
                    {t("roles.counterLimitLabel")}
                  </label>
                  <p className="mt-inline text-sm text-muted">{t("roles.counterLimitDesc")}</p>
                  <div className="mt-tight max-w-xs">
                    <SuffixInput
                      id="counter-refund-limit"
                      value={form.refund}
                      onChange={(v) => set({ refund: v })}
                      suffix={currencySymbol()}
                      placeholder={t("roles.noLimit")}
                      invalid={!!refundErr}
                      describedBy={refundErr ? "counter-refund-limit-err" : undefined}
                    />
                  </div>
                  {refundErr && (
                    <p id="counter-refund-limit-err" className="mt-tight text-sm text-danger">
                      {refundErr}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </SettingRow>
        <SettingRow label={t("roles.counterMoveLabel")} description={form.counterReschedule ? t("roles.counterMoveDesc") : t("roles.counterDefault")} layout="stack" labelFor={false}>
          {({ labelId }) => (
            <RadioGroup
              aria-labelledby={labelId}
              value={effective("reschedule")}
              onChange={(v) => set({ counterReschedule: v as CounterActionMode })}
              options={COUNTER_ACTION_MODES.map((m) => ({
                value: m,
                label: t(`roles.move_${m}`),
                description: t(`roles.move_${m}_desc`),
              }))}
            />
          )}
        </SettingRow>
        <SettingRow label={t("roles.counterWriteOffLabel")} description={form.counterWriteOff ? t("roles.counterWriteOffDesc") : t("roles.counterDefault")} layout="stack" labelFor={false}>
          {({ labelId }) => (
            <div className="flex flex-col gap-tight">
              <RadioGroup
                aria-labelledby={labelId}
                value={effective("writeOff")}
                onChange={(v) => set({ counterWriteOff: v as CounterActionMode })}
                options={COUNTER_ACTION_MODES.map((m) => ({
                  value: m,
                  label: t(`roles.writeOff_${m}`),
                  description: t(`roles.writeOff_${m}_desc`),
                }))}
              />
              <Link href="/settings/refunds?tab=writeoffs" className="text-sm text-muted underline-offset-4 hover:underline">
                {t("roles.counterSpotHint")}
              </Link>
            </div>
          )}
        </SettingRow>
      </SettingsSection>

      {mode === "create" ? (
        <CreateBar
          dirty={!!draft}
          invalid={invalid}
          saving={saving}
          note={t("roles.createNote")}
          invalidNote={t("roles.createInvalid")}
          submitLabel={t("roles.createRole")}
          onSubmit={submit}
          onCancel={() => router.push("/settings/roles")}
        />
      ) : (
        <SaveBar dirty={dirty} saving={saving} invalid={invalid} onSave={submit} onDiscard={() => setDraft(null)} />
      )}
    </div>
  );
}
