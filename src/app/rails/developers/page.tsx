"use client";

import { useState } from "react";
import { ChevronDown, KeyRound, Plus } from "lucide-react";
import { Button, Card, Checkbox, ConfirmDialog, DateField, EmptyState, Field, FormField, Modal, Notice, PageShell, SegmentedControl, StatusPill, useToast } from "@/components/ui";
import { cn } from "@/lib/cn";
import { CREDENTIALS, LIMITS, RAILS_NOW, SCOPES, type Credential, type Scope } from "../_lib/data";
import { ago, date } from "../_lib/format";
import { CopyButton, IdWithCopy } from "./_parts/Copy";
import { MonoChip } from "./_parts/CodeBlock";
import { DevNav } from "./_parts/DevNav";

const DAY_MS = 86_400_000;
const TODAY = new Date(RAILS_NOW + 6 * 3600_000).toISOString().slice(0, 10);
const NOT_BY_DEFAULT: Scope[] = ["settlement:write"];

/** Whole days until the end of the day it expires, in Dhaka. */
const daysLeft = (expiresOn: string) => Math.ceil((Date.parse(`${expiresOn}T23:59:59+06:00`) - RAILS_NOW) / DAY_MS);

/** A random string from the browser's crypto, drawn only inside an event handler. */
function randomToken(prefix: string, length: number) {
  const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return prefix + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}
function randomHex(length: number) {
  const bytes = new Uint8Array(length / 2);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

const IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}(\/(3[0-2]|[12]?\d))?$/;
function parseIps(raw: string): { ips: string[]; bad: string[] } {
  const ips = raw.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
  return { ips, bad: ips.filter((s) => !IPV4.test(s)) };
}

export default function Page() {
  const toast = useToast();
  const [creds, setCreds] = useState<Credential[]>(CREDENTIALS);
  const [revoking, setRevoking] = useState<Credential | null>(null);
  const [creating, setCreating] = useState(false);
  const [showRevoked, setShowRevoked] = useState(false);

  const active = creds.filter((c) => c.status === "active");
  const revoked = creds.filter((c) => c.status === "revoked");

  const revoke = () => {
    if (!revoking) return;
    const id = revoking.id;
    setCreds((all) => all.map((c) => (c.id === id ? { ...c, status: "revoked", revokedAt: new Date(RAILS_NOW).toISOString() } : c)));
    toast.success(`${revoking.name} revoked. Calls with ${id.slice(0, 7)}… are refused now.`);
    setRevoking(null);
  };

  return (
    <PageShell
      title="API credentials"
      description="A credential is how your server signs in to Rails. Swap it for a 15-minute token at POST /rails/v2/auth/token."
      actions={<Button icon={<Plus size={16} aria-hidden />} onClick={() => setCreating(true)}>New credential</Button>}
    >
      <div className="flex flex-col gap-major">
        <DevNav />

        <section aria-label="Active credentials" className="flex flex-col gap-section">
          {active.length === 0 ? (
            <Card>
              <EmptyState
                icon={<KeyRound size={20} strokeWidth={1.5} aria-hidden />}
                title="No active credentials"
                message="Create one so your server can sign in to Rails."
                action={<Button onClick={() => setCreating(true)}>New credential</Button>}
              />
            </Card>
          ) : (
            active.map((c) => <CredentialCard key={c.id} cred={c} onRevoke={() => setRevoking(c)} />)
          )}
          <p className="text-sm text-muted">To rotate one, create a new credential, deploy it, then revoke the old one.</p>
        </section>

        {revoked.length > 0 && (
          <section aria-label="Revoked credentials" className="flex flex-col gap-section">
            <button
              type="button"
              aria-expanded={showRevoked}
              onClick={() => setShowRevoked((v) => !v)}
              className="flex h-11 w-fit items-center gap-tight rounded-control text-sm font-medium text-fg"
            >
              <ChevronDown size={16} strokeWidth={1.5} aria-hidden className={cn("transition-transform duration-quick", !showRevoked && "-rotate-90")} />
              Revoked
              <span className="text-muted">{revoked.length}</span>
            </button>
            {showRevoked && revoked.map((c) => <CredentialCard key={c.id} cred={c} />)}
          </section>
        )}

        <Card title="Limits">
          <dl className="grid gap-x-major gap-y-comfortable sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
            {LIMITS.map((l) => (
              <div key={l.what} className="grid gap-inline sm:col-span-2 sm:grid-cols-subgrid sm:items-baseline">
                <dt className="text-sm text-muted">{l.what}</dt>
                <dd className="text-base text-fg">{l.value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <ConfirmDialog
        open={!!revoking}
        onClose={() => setRevoking(null)}
        onConfirm={revoke}
        title={revoking ? `Revoke ${revoking.name}?` : "Revoke credential"}
        message="Calls with cf_… stop working immediately, before their token expires. Orders already sold stay readable with your other credentials."
        confirmLabel="Revoke credential"
      />
      <NewCredential
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(c) => {
          setCreds((all) => [c, ...all]);
          toast.success(`${c.name} created.`);
        }}
      />
    </PageShell>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-inline">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="min-w-0 text-base text-fg">{children}</dd>
    </div>
  );
}

function CredentialCard({ cred: c, onRevoke }: { cred: Credential; onRevoke?: () => void }) {
  const left = c.expiresOn ? daysLeft(c.expiresOn) : null;
  const soon = c.status === "active" && left !== null && left <= 14;
  return (
    <Card
      as="article"
      title={
        <span className="flex flex-wrap items-center gap-tight">
          <span>{c.name}</span>
          <StatusPill tone={c.environment === "production" ? "info" : "neutral"}>{c.environment === "production" ? "Production" : "Staging"}</StatusPill>
          <StatusPill tone={c.status === "active" ? "success" : "neutral"}>{c.status === "active" ? "Active" : "Revoked"}</StatusPill>
        </span>
      }
      actions={onRevoke ? <Button variant="destructive" size="sm" onClick={onRevoke} aria-label={`Revoke ${c.name}`}>Revoke</Button> : undefined}
      className={cn(c.status === "revoked" && "opacity-90")}
    >
      <dl className="grid gap-x-major gap-y-section sm:grid-cols-2 xl:grid-cols-3">
        <Fact label="Credential ID"><IdWithCopy value={c.id} label={`${c.name} credential ID`} /></Fact>
        <Fact label="Last used">{c.lastUsedAt ? <span title={date(c.lastUsedAt)}>{ago(c.lastUsedAt)}</span> : <span className="text-muted">Never</span>}</Fact>
        <Fact label={c.status === "revoked" ? "Revoked" : "Expires"}>
          {c.status === "revoked" && c.revokedAt ? (
            date(c.revokedAt)
          ) : c.expiresOn ? (
            <span className={cn(soon && "text-warning")}>
              {date(c.expiresOn)}
              {left !== null && left >= 0 && <span className={cn("ml-tight", soon ? "text-warning" : "text-muted")}>{left === 0 ? "today" : left === 1 ? "tomorrow" : `in ${left} days`}</span>}
            </span>
          ) : (
            "Never"
          )}
        </Fact>
        <Fact label="Allowed IP addresses">
          {c.allowedIps.length ? (
            <span className="flex flex-wrap gap-inline">{c.allowedIps.map((ip) => <MonoChip key={ip}>{ip}</MonoChip>)}</span>
          ) : (
            "Any address"
          )}
        </Fact>
        <Fact label="Created">{date(c.createdAt)} by {c.createdBy}</Fact>
        <div className="flex min-w-0 flex-col gap-inline sm:col-span-2 xl:col-span-3">
          <dt className="text-sm text-muted">What it can do</dt>
          <dd className="flex flex-wrap gap-inline">{c.scopes.map((s) => <MonoChip key={s}>{s}</MonoChip>)}</dd>
        </div>
      </dl>
      {soon && c.status === "active" && (
        <Notice tone="warning" size="sm" className="mt-section">
          {left === 0 ? "This credential stops working at the end of today." : `This credential stops working in ${left} ${left === 1 ? "day" : "days"}.`} Create a new one and deploy it first.
        </Notice>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ create */

function NewCredential({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (c: Credential) => void }) {
  const [name, setName] = useState("");
  const [env, setEnv] = useState<"production" | "staging">("production");
  const [scopes, setScopes] = useState<Scope[]>(SCOPES.map((s) => s.id).filter((s) => !NOT_BY_DEFAULT.includes(s)));
  const [expires, setExpires] = useState("");
  const [ipText, setIpText] = useState("");
  const [tried, setTried] = useState(false);
  const [made, setMade] = useState<{ id: string; secret: string } | null>(null);
  const [stored, setStored] = useState(false);

  const { ips, bad } = parseIps(ipText);
  const nameError = tried && !name.trim() ? "Give it a name, so you can tell it apart later." : undefined;
  const scopeError = tried && scopes.length === 0 ? "Pick at least one thing it can do." : undefined;
  const ipError = bad.length ? `${bad.join(", ")} ${bad.length === 1 ? "is" : "are"} not an IPv4 address or range. Use a form like 13.228.71.4 or 13.228.71.0/24.` : undefined;

  const reset = () => {
    setName(""); setEnv("production"); setScopes(SCOPES.map((s) => s.id).filter((s) => !NOT_BY_DEFAULT.includes(s)));
    setExpires(""); setIpText(""); setTried(false); setMade(null); setStored(false);
  };
  const close = () => { onClose(); reset(); };

  const create = () => {
    setTried(true);
    if (!name.trim() || scopes.length === 0 || bad.length) return;
    const id = `cf_${randomHex(24)}`;
    const secret = randomToken("cfs_", 40);
    setMade({ id, secret });
    onCreated({
      id,
      name: name.trim(),
      scopes: SCOPES.map((s) => s.id).filter((s) => scopes.includes(s)),
      createdAt: new Date(RAILS_NOW).toISOString(),
      createdBy: "Turfly",
      expiresOn: expires || undefined,
      allowedIps: ips,
      status: "active",
      environment: env,
    });
  };

  if (made) {
    return (
      <Modal
        open={open}
        onClose={() => { if (stored) close(); }}
        title="Save your client secret"
        description={`${name.trim()} is ready. This is the only time the secret is shown.`}
        size="lg"
        closeLabel="Close"
        footer={<Button disabled={!stored} onClick={close}>Done</Button>}
      >
        <div className="flex flex-col gap-section">
          <Notice tone="warning">Copy the secret now. It is never shown again; if you lose it, create a new credential.</Notice>
          <SecretRow label="Client ID" value={made.id} />
          <SecretRow label="Client secret" value={made.secret} />
          <Checkbox label="I have stored the secret" checked={stored} onCheckedChange={setStored} />
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="New credential"
      description="Your server swaps it for a short-lived token. Give it only what it needs."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={close}>Cancel</Button>
          <Button onClick={create}>Create credential</Button>
        </>
      }
    >
      <div className="flex flex-col gap-major">
        <FormField label="Name" required placeholder="Production" value={name} error={nameError} onChange={(e) => setName(e.target.value)} />
        <Field label="Environment" help={env === "production" ? "Real orders on api.counterfoil.app." : "Practice orders on continuum.counterfoil.app."}>
          <SegmentedControl
            aria-label="Environment"
            value={env}
            onChange={(v) => setEnv(v as "production" | "staging")}
            options={[{ value: "production", label: "Production" }, { value: "staging", label: "Staging" }]}
            tone="neutral"
          />
        </Field>
        <fieldset className="flex flex-col gap-tight">
          <legend className="mb-tight text-sm font-medium text-muted">What it can do</legend>
          {SCOPES.map((s) => (
            <Checkbox
              key={s.id}
              checked={scopes.includes(s.id)}
              onCheckedChange={(on) => setScopes((all) => (on ? [...all, s.id] : all.filter((x) => x !== s.id)))}
              label={<span className="font-mono text-sm">{s.id}</span>}
              description={s.text}
            />
          ))}
          {scopeError && <p className="text-xs text-danger">{scopeError}</p>}
        </fieldset>
        <Field label="Expires" help="It stops working at the end of this day. Leave empty for no expiry.">
          <div className="flex flex-wrap items-center gap-tight">
            <DateField
              value={expires || null}
              onChange={setExpires}
              today={TODAY}
              min={TODAY}
              size="form"
              placeholder="No expiry"
              labels={{ open: "Open calendar", previousMonth: "Previous month", nextMonth: "Next month", today: "Today" }}
            />
            {expires && <Button variant="tertiary" size="sm" onClick={() => setExpires("")}>Clear</Button>}
          </div>
        </Field>
        <FormField
          variant="textarea"
          rows={3}
          label="Allowed IP addresses"
          help="Optional. One per line or separated by commas. Leave empty to allow any address."
          placeholder={"13.228.71.0/24"}
          value={ipText}
          error={ipError}
          onChange={(e) => setIpText(e.target.value)}
        />
      </div>
    </Modal>
  );
}

function SecretRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-inline">
      <span className="text-sm font-medium text-muted">{label}</span>
      <div className="flex items-center gap-tight rounded-control border border-hairline bg-subtle py-inline pl-comfortable pr-inline">
        <span className="min-w-0 flex-1 select-all break-all font-mono text-sm text-fg">{value}</span>
        <CopyButton text={value} label={label.toLowerCase()} />
      </div>
    </div>
  );
}
