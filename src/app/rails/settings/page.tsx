"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Copy, Phone, Trash2 } from "lucide-react";
import { Button, Card, ConfirmDialog, DetailCard, EmptyState, FactGrid, FormField, Select, StatusPill, Tabs, tabPanelProps, useToast } from "@/components/ui";
import { PageShell } from "@/components/ui/PageShell";
import { CONTACTS, MARKETPLACE, ROLES, TEAM, VENUES, type ContactNumber, type Member, type Role } from "../_lib/data";
import { ago, date, money, pct } from "../_lib/format";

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

/* ------------------------------------------------------------ marketplace */

function Copyable({ label, value }: { label: string; value: string }) {
  const toast = useToast();
  return (
    <div className="flex items-center justify-between gap-comfortable py-tight">
      <div className="min-w-0">
        <p className="text-sm text-muted">{label}</p>
        <p className="truncate font-mono text-sm">{value}</p>
      </div>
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
    </div>
  );
}

function MarketplaceTab() {
  const toast = useToast();
  const [saved, setSaved] = useState(MARKETPLACE.name);
  const [name, setName] = useState(MARKETPLACE.name);
  const changed = name.trim() !== saved && name.trim().length > 0;

  return (
    <div className="grid grid-cols-1 gap-section">
      <Card as="section" title="Marketplace name">
        <form
          className="flex max-w-xl flex-col gap-comfortable"
          onSubmit={(e) => {
            e.preventDefault();
            if (!changed) return;
            setSaved(name.trim());
            toast.success(`Name saved. Venues now see ${name.trim()}.`);
          }}
        >
          <FormField label="Name" value={name} onChange={(e) => setName(e.target.value)} help="Venues and their buyers see this name." error={name.trim() ? undefined : "Enter a name."} />
          <Button type="submit" disabled={!changed} className="self-start">Save name</Button>
        </form>
      </Card>

      <DetailCard title="About this marketplace">
        <FactGrid
          tone="primary"
          columns={3}
          facts={[
            { key: "handle", label: "Handle", value: MARKETPLACE.handle, mono: true },
            { key: "status", label: "Status", value: <StatusPill tone={MARKETPLACE.status === "active" ? "success" : "warning"}>{MARKETPLACE.status === "active" ? "Active" : "Paused"}</StatusPill> },
            { key: "reg", label: "Registered", value: date(MARKETPLACE.registeredAt) },
            {
              key: "rate",
              label: "Default commission",
              value: (
                <span className="flex flex-col">
                  {pct(MARKETPLACE.defaultCommissionBps)}
                  <Link href="/rails/commission" className="text-sm font-medium text-brand-foreground hover:underline">Change in Commission</Link>
                </span>
              ),
            },
            {
              key: "credit",
              label: "Credit limit",
              value: (
                <span className="flex flex-col">
                  {money(MARKETPLACE.creditLimit)}
                  <span className="text-sm font-normal text-muted">Set by Counterfoil. Ask us to raise it.</span>
                </span>
              ),
              span: 2,
            },
          ]}
        />
      </DetailCard>

      <DetailCard title="API addresses" description="Where your server sends its requests.">
        <div className="divide-y divide-hairline">
          <Copyable label="Staging" value={MARKETPLACE.apiBase.staging} />
          <Copyable label="Production" value={MARKETPLACE.apiBase.production} />
        </div>
      </DetailCard>
    </div>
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
    <div className="grid grid-cols-1 gap-section">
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
  const [country, setCountry] = useState("+880");
  const [number, setNumber] = useState("");
  const [label, setLabel] = useState("");
  const [venueId, setVenueId] = useState(VENUES[0].id);
  const [touched, setTouched] = useState(false);

  const digits = number.replace(/[\s-]/g, "");
  const valid = /^\d{6,12}$/.test(digits);
  const error = touched && number && !valid ? "Use digits only, 6 to 12 of them." : undefined;

  return (
    <Card as="section" title={title}>
      <p className="mb-comfortable text-sm text-muted">{description}</p>
      {list.length === 0 ? (
        <EmptyState icon={<Phone size={22} strokeWidth={1.5} />} title="No numbers yet." className="mb-section" />
      ) : (
        <ul className="mb-section divide-y divide-hairline rounded-card border border-line">
          {list.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-comfortable px-comfortable py-tight">
              <div className="min-w-0">
                <p className="text-base font-medium">{c.country} {c.number}</p>
                <p className="truncate text-sm text-muted">
                  {[venue ? VENUES.find((v) => v.id === c.venueId)?.name : null, c.label].filter(Boolean).join(" · ") || "No label"}
                </p>
              </div>
              <Button size="sm" variant="tertiary" icon={<Trash2 size={14} aria-hidden />} aria-label={`Remove ${c.country} ${c.number}`} onClick={() => onRemove(c)}>Remove</Button>
            </li>
          ))}
        </ul>
      )}
      <form
        noValidate
        className="grid grid-cols-1 gap-comfortable border-t border-hairline pt-section sm:grid-cols-2 lg:grid-cols-12"
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (!valid) return;
          onAdd({ id: `cn_new_${list.length}_${digits}`, venueId: venue ? venueId : null, country, number: number.trim(), label: label.trim() });
          setNumber("");
          setLabel("");
          setTouched(false);
        }}
      >
        {venue && (
          <div className="flex flex-col gap-tight lg:col-span-3">
            <label htmlFor={`v-${title}`} className="text-sm font-medium">Venue</label>
            <Select id={`v-${title}`} value={venueId} onChange={setVenueId} options={VENUES.map((v) => ({ value: v.id, label: v.name }))} />
          </div>
        )}
        <div className="flex flex-col gap-tight lg:col-span-3">
          <label htmlFor={`c-${title}`} className="text-sm font-medium">Country</label>
          <Select id={`c-${title}`} value={country} onChange={setCountry} options={COUNTRIES} />
        </div>
        <FormField className={venue ? "lg:col-span-2" : "lg:col-span-3"} label="Number" placeholder="1712-345678" inputMode="tel" value={number} onChange={(e) => setNumber(e.target.value)} error={error} />
        <FormField className={venue ? "lg:col-span-2" : "lg:col-span-3"} label="Label" placeholder={venue ? "Front desk" : "Support line"} value={label} onChange={(e) => setLabel(e.target.value)} />
        <div className="flex items-end lg:col-span-2">
          <Button type="submit" variant="secondary" disabled={!valid} className="w-full">Add number</Button>
        </div>
      </form>
    </Card>
  );
}

/* ------------------------------------------------------------ team */

const roleOptions = (withOwner: boolean) =>
  ROLES.filter((r) => withOwner || r.id !== "owner").map((r) => ({ value: r.id, label: r.label, note: r.can }));

function TeamTab() {
  const toast = useToast();
  const [members, setMembers] = useState<Member[]>(() => [...TEAM]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("manager");
  const [tried, setTried] = useState(false);
  const [revoking, setRevoking] = useState<Member | null>(null);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const dup = members.some((m) => m.email.toLowerCase() === email.trim().toLowerCase());
  const error = !tried ? undefined : !emailOk ? "Enter a full email address." : dup ? "This person is already on the team." : undefined;

  return (
    <div className="grid grid-cols-1 gap-section">
      <Card as="section" title="Invite someone">
        <form
          noValidate
          className="grid grid-cols-1 gap-comfortable sm:grid-cols-2 lg:grid-cols-12"
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (!emailOk || dup) return;
            setMembers((m) => [...m, { id: `tm_new_${m.length}`, name: email.trim().split("@")[0], email: email.trim(), role, status: "invited", invitedAt: new Date(Date.parse("2026-12-22T16:40:00+06:00")).toISOString() }]);
            toast.success(`Invitation sent to ${email.trim()}.`);
            setEmail("");
            setTried(false);
          }}
        >
          <FormField className="lg:col-span-5" label="Email" variant="email" placeholder="name@turfly.app" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <div className="flex flex-col gap-tight lg:col-span-5">
            <label htmlFor="invite-role" className="text-sm font-medium">Role</label>
            <Select id="invite-role" value={role} onChange={(v) => setRole(v as Role)} options={roleOptions(false).map((o) => ({ ...o, label: `${o.label}: ${o.note}`, note: undefined }))} />
          </div>
          <div className="flex items-end lg:col-span-2">
            <Button type="submit" className="w-full">Send invitation</Button>
          </div>
        </form>
      </Card>

      <section aria-labelledby="members-h">
        <h2 id="members-h" className="mb-tight text-md font-semibold">Members</h2>
        <ul className="card-surface divide-y divide-hairline">
          {members.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-comfortable px-card py-comfortable">
              <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-subtle text-sm font-semibold ring-1 ring-line">{m.name.charAt(0).toUpperCase()}</span>
              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate text-base font-medium">{m.name}</p>
                <p className="truncate text-sm text-muted">{m.email}</p>
              </div>
              <p className="text-sm text-muted">
                {m.status === "active" ? `Active, ${m.lastActiveAt ? ago(m.lastActiveAt) : "never"}` : `Invited ${m.invitedAt ? ago(m.invitedAt) : ""}`}
              </p>
              {m.role === "owner" ? (
                <StatusPill tone="neutral">Owner</StatusPill>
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
        </ul>
        <p className="mt-tight text-sm text-muted">The owner can&rsquo;t be removed or given another role.</p>
      </section>

      <DetailCard title="Roles">
        <dl className="grid grid-cols-1 gap-comfortable sm:grid-cols-2">
          {ROLES.map((r) => (
            <div key={r.id}>
              <dt className="text-base font-medium">{r.label}</dt>
              <dd className="text-sm text-muted">{r.can}</dd>
            </div>
          ))}
        </dl>
      </DetailCard>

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
