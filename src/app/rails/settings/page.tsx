"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Copy, Plus, Trash2 } from "lucide-react";
import { Button, ConfirmDialog, FormField, Modal, Select, Tabs, tabPanelProps, useToast } from "@/components/ui";
import { PageShell } from "@/components/ui/PageShell";
import { CONTACTS, MARKETPLACE, ROLES, TEAM, VENUES, type ContactNumber, type Member, type Role } from "../_lib/data";
import { ago, date, money, pct } from "../_lib/format";
import { EmptyRow, Initials, Panel, Rows, Section, StatusDot } from "../_components/kit";

type Tab = "marketplace" | "contacts" | "team";
const TABS: { value: Tab; label: string }[] = [
  { value: "marketplace", label: "Marketplace" },
  { value: "contacts", label: "Contact numbers" },
  { value: "team", label: "Team" },
];

/** The tab lives in the URL hash, so a link can open Contact numbers directly. */
const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const readHash = () => window.location.hash.replace("#", "");

export default function SettingsPage() {
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  const tab: Tab = TABS.some((t) => t.value === hash) ? (hash as Tab) : "marketplace";

  return (
    <PageShell title="Settings" description="Your marketplace, the numbers people call and the team that runs this panel.">
      <Tabs id="settings" aria-label="Settings sections" items={TABS} value={tab} onChange={(v) => { window.location.hash = v; }} className="mb-major" />
      <div {...tabPanelProps("settings", tab)} className="outline-none">
        {tab === "marketplace" && <MarketplaceTab />}
        {tab === "contacts" && <ContactsTab />}
        {tab === "team" && <TeamTab />}
      </div>
    </PageShell>
  );
}

/* ------------------------------------------------------------ setting rows */

/** One setting: its label, what it is now, and the way to change it. */
function SettingRow({ label, value, note, action }: { label: string; value: React.ReactNode; note?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <li className="flex min-h-14 flex-wrap items-center gap-x-section gap-y-tight px-card py-comfortable">
      <div className="min-w-0 basis-40 sm:basis-52">
        <p className="text-sm text-muted">{label}</p>
      </div>
      <div className="min-w-0 flex-1 basis-48">
        <div className="break-words text-base text-fg">{value}</div>
        {note && <div className="text-sm text-muted">{note}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </li>
  );
}

/* ------------------------------------------------------------ marketplace */

function CopyRow({ label, value }: { label: string; value: string }) {
  const toast = useToast();
  return (
    <SettingRow
      label={label}
      value={<span className="font-mono text-sm">{value}</span>}
      action={
        <Button
          size="sm"
          variant="secondary"
          icon={<Copy size={14} aria-hidden />}
          aria-label={`Copy the ${label.toLowerCase()} address`}
          onClick={() => {
            void navigator.clipboard?.writeText(value);
            toast.success(`${label} address copied.`);
          }}
        >
          Copy
        </Button>
      }
    />
  );
}

function MarketplaceTab() {
  const toast = useToast();
  const [saved, setSaved] = useState(MARKETPLACE.name);
  const [editing, setEditing] = useState(false);

  return (
    <div className="flex max-w-4xl flex-col gap-major">
      <Section title="Marketplace" id="marketplace">
        <Panel>
          <ul className="flex flex-col divide-y divide-hairline">
            <SettingRow
              label="Name"
              value={saved}
              note="Venues and their buyers see this name."
              action={<Button size="sm" variant="secondary" onClick={() => setEditing(true)} aria-label="Change the marketplace name">Change</Button>}
            />
            <SettingRow label="Handle" value={<span className="font-mono text-sm">{MARKETPLACE.handle}</span>} />
            <SettingRow
              label="Status"
              value={<StatusDot tone={MARKETPLACE.status === "active" ? "success" : "warning"}>{MARKETPLACE.status === "active" ? "Active" : "Paused"}</StatusDot>}
            />
            <SettingRow label="Registered" value={date(MARKETPLACE.registeredAt)} />
            <SettingRow
              label="Default commission"
              value={pct(MARKETPLACE.defaultCommissionBps)}
              action={
                <Link href="/rails/commission" className="inline-flex min-h-11 items-center text-sm font-medium text-fg hover:text-brand-foreground md:min-h-9">
                  Change in Commission
                </Link>
              }
            />
            <SettingRow label="Credit limit" value={money(MARKETPLACE.creditLimit)} note="Set by Counterfoil. Ask us to raise it." />
          </ul>
        </Panel>
      </Section>

      <Section title="API addresses" id="api" description="Where your server sends its requests.">
        <Panel>
          <ul className="flex flex-col divide-y divide-hairline">
            <CopyRow label="Staging" value={MARKETPLACE.apiBase.staging} />
            <CopyRow label="Production" value={MARKETPLACE.apiBase.production} />
          </ul>
        </Panel>
      </Section>

      <NameModal
        open={editing}
        current={saved}
        onClose={() => setEditing(false)}
        onSave={(n) => {
          setSaved(n);
          setEditing(false);
          toast.success(`Name saved. Venues now see ${n}.`);
        }}
      />
    </div>
  );
}

function NameModal({ open, current, onClose, onSave }: { open: boolean; current: string; onClose: () => void; onSave: (name: string) => void }) {
  const [name, setName] = useState(current);
  const changed = name.trim() !== current && name.trim().length > 0;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Marketplace name"
      description="Venues and their buyers see this name."
      footer={
        <>
          <Button variant="tertiary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="name-form" disabled={!changed}>Save name</Button>
        </>
      }
    >
      <form
        id="name-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (changed) onSave(name.trim());
        }}
      >
        <FormField label="Name" value={name} onChange={(e) => setName(e.target.value)} error={name.trim() ? undefined : "Enter a name."} />
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------ contacts */

const COUNTRIES = [
  { value: "+880", label: "+880 Bangladesh" },
  { value: "+60", label: "+60 Malaysia" },
  { value: "+1", label: "+1 US and Canada" },
];

function ContactsTab() {
  const [list, setList] = useState<ContactNumber[]>(() => [...CONTACTS]);
  const [removing, setRemoving] = useState<ContactNumber | null>(null);
  const toast = useToast();

  return (
    <div className="flex max-w-4xl flex-col gap-major">
      <ContactSection
        title="Turfly's numbers"
        description="Shown to venue staff when they need you."
        venue={false}
        list={list.filter((c) => c.venueId === null)}
        onAdd={(c) => { setList((l) => [...l, c]); toast.success("Number added."); }}
        onRemove={setRemoving}
      />
      <ContactSection
        title="Venue numbers"
        description="The numbers Turfly calls a venue on."
        venue
        list={list.filter((c) => c.venueId !== null)}
        onAdd={(c) => { setList((l) => [...l, c]); toast.success("Number added."); }}
        onRemove={setRemoving}
      />
      <ConfirmDialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) setList((l) => l.filter((c) => c.id !== removing.id));
          toast.success("Number removed.");
          setRemoving(null);
        }}
        title="Remove this number?"
        message={removing ? `${removing.country} ${removing.number}${removing.label ? ` (${removing.label})` : ""} will no longer be shown or called.` : undefined}
        confirmLabel="Remove number"
      />
    </div>
  );
}

function ContactSection({ title, description, venue, list, onAdd, onRemove }: { title: string; description: string; venue: boolean; list: ContactNumber[]; onAdd: (c: ContactNumber) => void; onRemove: (c: ContactNumber) => void }) {
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState("+880");
  const [number, setNumber] = useState("");
  const [label, setLabel] = useState("");
  const [venueId, setVenueId] = useState(VENUES[0].id);
  const [touched, setTouched] = useState(false);

  const digits = number.replace(/[\s-]/g, "");
  const valid = /^\d{6,12}$/.test(digits);
  const error = touched && number && !valid ? "Use digits only, 6 to 12 of them." : undefined;
  const formId = `add-number-${venue ? "venue" : "own"}`;

  const close = () => {
    setNumber("");
    setLabel("");
    setTouched(false);
    setOpen(false);
  };

  return (
    <Section
      id={formId}
      title={title}
      description={description}
      aside={<Button size="sm" variant="secondary" icon={<Plus size={14} aria-hidden />} onClick={() => setOpen(true)}>Add number</Button>}
    >
      <Panel>
        <Rows>
          {list.length === 0 && <EmptyRow>No numbers yet.</EmptyRow>}
          {list.map((c) => (
            <li key={c.id} className="flex min-h-14 items-center justify-between gap-comfortable px-card py-comfortable">
              <div className="min-w-0">
                <p className="text-base font-medium text-fg">{c.country} {c.number}</p>
                <p className="truncate text-sm text-muted">
                  {[venue ? VENUES.find((v) => v.id === c.venueId)?.name : null, c.label].filter(Boolean).join(" · ") || "No label"}
                </p>
              </div>
              <Button size="sm" variant="tertiary" icon={<Trash2 size={14} aria-hidden />} aria-label={`Remove ${c.country} ${c.number}`} onClick={() => onRemove(c)}>Remove</Button>
            </li>
          ))}
        </Rows>
      </Panel>

      <Modal
        open={open}
        onClose={close}
        title="Add a number"
        description={description}
        footer={
          <>
            <Button variant="tertiary" onClick={close}>Cancel</Button>
            <Button type="submit" form={formId} disabled={!valid}>Add number</Button>
          </>
        }
      >
        <form
          id={formId}
          noValidate
          className="flex flex-col gap-comfortable"
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (!valid) return;
            onAdd({ id: `cn_new_${list.length}_${digits}`, venueId: venue ? venueId : null, country, number: number.trim(), label: label.trim() });
            close();
          }}
        >
          {venue && (
            <div className="flex flex-col gap-tight">
              <label htmlFor={`v-${formId}`} className="text-sm font-medium text-muted">Venue</label>
              <Select id={`v-${formId}`} value={venueId} onChange={setVenueId} options={VENUES.map((v) => ({ value: v.id, label: v.name }))} />
            </div>
          )}
          <div className="flex flex-col gap-tight">
            <label htmlFor={`c-${formId}`} className="text-sm font-medium text-muted">Country</label>
            <Select id={`c-${formId}`} value={country} onChange={setCountry} options={COUNTRIES} />
          </div>
          <FormField label="Number" placeholder="1712-345678" inputMode="tel" value={number} onChange={(e) => setNumber(e.target.value)} error={error} />
          <FormField label="Label" placeholder={venue ? "Front desk" : "Support line"} value={label} onChange={(e) => setLabel(e.target.value)} />
        </form>
      </Modal>
    </Section>
  );
}

/* ------------------------------------------------------------ team */

const roleOptions = (withOwner: boolean) =>
  ROLES.filter((r) => withOwner || r.id !== "owner").map((r) => ({ value: r.id, label: r.label, note: r.can }));

function TeamTab() {
  const toast = useToast();
  const [members, setMembers] = useState<Member[]>(() => [...TEAM]);
  const [inviting, setInviting] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("manager");
  const [tried, setTried] = useState(false);
  const [revoking, setRevoking] = useState<Member | null>(null);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const dup = members.some((m) => m.email.toLowerCase() === email.trim().toLowerCase());
  const error = !tried ? undefined : !emailOk ? "Enter a full email address." : dup ? "This person is already on the team." : undefined;

  const closeInvite = () => {
    setEmail("");
    setTried(false);
    setInviting(false);
  };

  return (
    <div className="flex max-w-4xl flex-col gap-major">
      <Section
        id="members"
        title="Members"
        description="The owner can't be removed or given another role."
        aside={<Button size="sm" icon={<Plus size={14} aria-hidden />} onClick={() => setInviting(true)}>Invite</Button>}
      >
        <Panel>
          <Rows>
            {members.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-comfortable px-card py-comfortable">
                <Initials name={m.name} />
                <div className="min-w-0 flex-1 basis-48">
                  <p className="truncate text-base font-medium text-fg">{m.name}</p>
                  <p className="truncate text-sm text-muted">{m.email}</p>
                </div>
                <p className="text-sm text-muted">
                  {m.status === "active" ? `Active, ${m.lastActiveAt ? ago(m.lastActiveAt) : "never"}` : `Invited ${m.invitedAt ? ago(m.invitedAt) : ""}`}
                </p>
                {m.role === "owner" ? (
                  <span className="w-44 text-sm font-medium text-fg-secondary">Owner</span>
                ) : (
                  <div className="w-44">
                    <Select
                      size="sm"
                      aria-label={`Role for ${m.name}`}
                      value={m.role}
                      options={roleOptions(false)}
                      onChange={(v) => {
                        setMembers((all) => all.map((x) => (x.id === m.id ? { ...x, role: v as Role } : x)));
                        toast.success(`${m.name} is now ${ROLES.find((r) => r.id === v)!.label}.`);
                      }}
                    />
                  </div>
                )}
                {m.status === "invited" && (
                  <div className="flex gap-tight">
                    <Button size="sm" variant="secondary" aria-label={`Resend the invitation to ${m.email}`} onClick={() => toast.success(`Invitation sent again to ${m.email}.`)}>Resend</Button>
                    <Button size="sm" variant="tertiary" aria-label={`Revoke the invitation to ${m.email}`} onClick={() => setRevoking(m)}>Revoke</Button>
                  </div>
                )}
              </li>
            ))}
          </Rows>
        </Panel>
      </Section>

      <Section title="Roles" id="roles">
        <dl className="grid grid-cols-1 gap-comfortable sm:grid-cols-2">
          {ROLES.map((r) => (
            <div key={r.id}>
              <dt className="text-base font-medium text-fg">{r.label}</dt>
              <dd className="text-sm text-muted">{r.can}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Modal
        open={inviting}
        onClose={closeInvite}
        title="Invite someone"
        footer={
          <>
            <Button variant="tertiary" onClick={closeInvite}>Cancel</Button>
            <Button type="submit" form="invite-form">Send invitation</Button>
          </>
        }
      >
        <form
          id="invite-form"
          noValidate
          className="flex flex-col gap-comfortable"
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (!emailOk || dup) return;
            setMembers((m) => [...m, { id: `tm_new_${m.length}`, name: email.trim().split("@")[0], email: email.trim(), role, status: "invited", invitedAt: new Date(Date.parse("2026-12-22T16:40:00+06:00")).toISOString() }]);
            toast.success(`Invitation sent to ${email.trim()}.`);
            closeInvite();
          }}
        >
          <FormField label="Email" variant="email" placeholder="name@turfly.app" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <div className="flex flex-col gap-tight">
            <label htmlFor="invite-role" className="text-sm font-medium text-muted">Role</label>
            <Select id="invite-role" value={role} onChange={(v) => setRole(v as Role)} options={roleOptions(false)} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!revoking}
        onClose={() => setRevoking(null)}
        onConfirm={() => {
          if (revoking) setMembers((all) => all.filter((x) => x.id !== revoking.id));
          toast.success("Invitation revoked.");
          setRevoking(null);
        }}
        title="Revoke this invitation?"
        message={revoking ? `${revoking.email} will no longer be able to join. You can invite them again later.` : undefined}
        confirmLabel="Revoke invitation"
      />
    </div>
  );
}
