"use client";

import { useState } from "react";
import { Archive, ArrowDown, ArrowUp, ChevronDown, Image as ImageIcon, Images, Link2, List, MapPin, Pencil, Plus, Type, AlignLeft, type LucideIcon } from "lucide-react";
import { ActionMenu, Button, FormField, Modal, Select, useToast } from "@/components/ui";
import { PageShell } from "@/components/ui/PageShell";
import { cn } from "@/lib/cn";
import { BRAND_FIELDS, FIELD_KINDS, VENUES, type BrandField, type FieldKind } from "../_lib/data";
import { EmptyRow, Meter, Panel, Section } from "../_components/kit";

const KIND_ICON: Record<FieldKind, LucideIcon> = {
  text: Type,
  long_text: AlignLeft,
  image: ImageIcon,
  gallery: Images,
  link: Link2,
  list: List,
};
const kindLabel = (k: FieldKind) => FIELD_KINDS.find((x) => x.id === k)!.label;
const VENUE_COUNT = VENUES.length;

export default function VenuePagesPage() {
  const toast = useToast();
  const [fields, setFields] = useState<BrandField[]>(() => BRAND_FIELDS.map((f) => ({ ...f })));
  const [venueId, setVenueId] = useState(VENUES[0].id);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<BrandField | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const active = fields.filter((f) => !f.archived);
  const archived = fields.filter((f) => f.archived);
  const taken = (label: string, exceptId?: string) => fields.some((f) => f.id !== exceptId && f.label.trim().toLowerCase() === label.trim().toLowerCase());

  const move = (id: string, dir: -1 | 1) =>
    setFields((all) => {
      const act = all.filter((f) => !f.archived);
      const at = act.findIndex((f) => f.id === id);
      const other = act[at + dir];
      if (!other) return all;
      const next = [...all];
      const i = next.findIndex((f) => f.id === id);
      const j = next.findIndex((f) => f.id === other.id);
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const patch = (id: string, p: Partial<BrandField>) => setFields((all) => all.map((f) => (f.id === id ? { ...f, ...p } : f)));

  return (
    <PageShell
      title="Venue pages"
      description="Fields every venue fills in for its page on Turfly. Operators fill them in Counterfoil, for all their venues or one at a time. Every field is optional."
    >
      <div className="grid grid-cols-1 items-start gap-major lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-major">
          <Section
            id="fields"
            title="Fields, in page order"
            aside={
              <>
                <span>{active.length} on the page</span>
                <Button size="sm" icon={<Plus size={14} aria-hidden />} onClick={() => setAdding(true)}>Add field</Button>
              </>
            }
          >
            <Panel>
              <ul className="flex flex-col divide-y divide-hairline">
                {active.map((f, i) => {
                  const Icon = KIND_ICON[f.kind];
                  return (
                    <li key={f.id} className="flex items-start gap-comfortable px-card py-comfortable">
                      <span aria-hidden className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-control bg-subtle text-fg-secondary">
                        <Icon size={18} strokeWidth={1.75} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-base font-medium text-fg">{f.label}</p>
                        <p className="text-sm text-muted">{kindLabel(f.kind)}</p>
                        {f.help && <p className="mt-inline text-sm text-muted">{f.help}</p>}
                        <div className="mt-tight flex items-center gap-tight">
                          <div className="w-20 shrink-0"><Meter className="h-1.5" label={`Filled by ${f.filled} of ${VENUE_COUNT} venues`} segments={[{ value: f.filled / VENUE_COUNT, className: "bg-strong" }]} /></div>
                          <span className="whitespace-nowrap text-sm text-muted">{f.filled} of {VENUE_COUNT} venues</span>
                        </div>
                      </div>
                      <ActionMenu
                        label={`Actions for ${f.label}`}
                        items={[
                          { key: "edit", label: "Edit", icon: <Pencil size={14} aria-hidden />, onSelect: () => setEditing(f) },
                          { key: "up", label: "Move up", icon: <ArrowUp size={14} aria-hidden />, disabled: i === 0, onSelect: () => move(f.id, -1) },
                          { key: "down", label: "Move down", icon: <ArrowDown size={14} aria-hidden />, disabled: i === active.length - 1, onSelect: () => move(f.id, 1) },
                          {
                            key: "archive",
                            label: "Archive",
                            icon: <Archive size={14} aria-hidden />,
                            separated: true,
                            onSelect: () => {
                              patch(f.id, { archived: true });
                              toast.success(`${f.label} archived. Venues keep what they wrote.`);
                            },
                          },
                        ]}
                      />
                    </li>
                  );
                })}
                {active.length === 0 && <EmptyRow>No fields on the page. Add one, or restore an archived field.</EmptyRow>}
              </ul>
            </Panel>
          </Section>

          <section aria-labelledby="arch-h" className="flex flex-col gap-tight">
            <button
              type="button"
              aria-expanded={showArchived}
              aria-controls="archived-list"
              onClick={() => setShowArchived((v) => !v)}
              className="flex min-h-11 w-full items-center justify-between rounded-card text-left md:min-h-9"
            >
              <h2 id="arch-h" className="text-md font-semibold tracking-title text-fg">
                Archived <span className="font-normal text-muted">· {archived.length}</span>
              </h2>
              <ChevronDown size={18} aria-hidden className={cn("text-muted transition-transform duration-quick", showArchived && "rotate-180")} />
            </button>
            {showArchived && (
              <div id="archived-list" className="flex flex-col gap-comfortable">
                <p className="text-sm text-muted">Archived fields are off the page, but what venues wrote in them is kept. Restore one and it all comes back.</p>
                {archived.length === 0 ? (
                  <p className="text-sm text-muted">Nothing archived.</p>
                ) : (
                  <Panel>
                    <ul className="flex flex-col divide-y divide-hairline">
                      {archived.map((f) => (
                        <li key={f.id} className="flex items-center justify-between gap-comfortable px-card py-comfortable">
                          <div className="min-w-0">
                            <p className="truncate text-base font-medium text-muted">{f.label}</p>
                            <p className="text-sm text-muted">{kindLabel(f.kind)} · Filled by {f.filled} of {VENUE_COUNT} venues</p>
                          </div>
                          <Button
                            size="sm"
                            variant="secondary"
                            aria-label={`Restore ${f.label}`}
                            onClick={() => {
                              setFields((all) => [...all.filter((x) => x.id !== f.id && !x.archived), { ...f, archived: false }, ...all.filter((x) => x.id !== f.id && x.archived)]);
                              toast.success(`${f.label} is back on the page, at the end.`);
                            }}
                          >
                            Restore
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </Panel>
                )}
              </div>
            )}
          </section>
        </div>

        <div className="min-w-0 lg:sticky lg:top-section lg:col-span-2">
          <Preview fields={active} venueId={venueId} onVenue={setVenueId} />
        </div>
      </div>

      <AddFieldModal
        open={adding}
        taken={taken}
        onClose={() => setAdding(false)}
        onAdd={(f) => {
          setFields((all) => [...all.filter((x) => !x.archived), f, ...all.filter((x) => x.archived)]);
          setAdding(false);
          toast.success(`${f.label} added. Venues can fill it in now.`);
        }}
      />
      <EditFieldModal
        field={editing}
        taken={taken}
        onClose={() => setEditing(null)}
        onSave={(label, help) => {
          if (editing) patch(editing.id, { label, help });
          setEditing(null);
          toast.success(`${label} saved.`);
        }}
      />
    </PageShell>
  );
}

/* ------------------------------------------------------------ add / edit */

function AddFieldModal({ open, taken, onAdd, onClose }: { open: boolean; taken: (label: string) => boolean; onAdd: (f: BrandField) => void; onClose: () => void }) {
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState<FieldKind>("text");
  const [help, setHelp] = useState("");
  const [tried, setTried] = useState(false);
  const k = FIELD_KINDS.find((x) => x.id === kind)!;
  const error = !tried ? undefined : !label.trim() ? "Name the field." : taken(label) ? "A field with this name exists. Use another name." : undefined;

  const close = () => {
    setLabel("");
    setHelp("");
    setKind("text");
    setTried(false);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Add a field"
      footer={
        <>
          <Button variant="tertiary" onClick={close}>Cancel</Button>
          <Button type="submit" form="add-field-form">Add field</Button>
        </>
      }
    >
      <form
        id="add-field-form"
        noValidate
        className="flex flex-col gap-comfortable"
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          if (!label.trim() || taken(label)) return;
          onAdd({ id: `bf_new_${label.trim().toLowerCase().replace(/\W+/g, "_")}`, label: label.trim(), kind, help: help.trim(), archived: false, filled: 0 });
          setLabel("");
          setHelp("");
          setKind("text");
          setTried(false);
        }}
      >
        <FormField label="Label" placeholder="Opening hours" value={label} onChange={(e) => setLabel(e.target.value)} error={error} />
        <FormField
          variant="select"
          label="Kind"
          value={kind}
          options={FIELD_KINDS.map((x) => ({ value: x.id, label: x.label }))}
          onChange={(e) => setKind(e.target.value as FieldKind)}
          help={`${k.help} A field's kind can't change later.`}
        />
        <FormField label="Help for operators" placeholder="Optional" value={help} onChange={(e) => setHelp(e.target.value)} help="Shown under the field in the operator's form." />
      </form>
    </Modal>
  );
}

function EditFieldModal({ field, taken, onSave, onClose }: { field: BrandField | null; taken: (label: string, id?: string) => boolean; onSave: (label: string, help: string) => void; onClose: () => void }) {
  return (
    <Modal open={!!field} onClose={onClose} title={field ? `Edit ${field.label}` : "Edit field"}>
      {field && <EditForm key={field.id} field={field} taken={taken} onSave={onSave} onCancel={onClose} />}
    </Modal>
  );
}

function EditForm({ field: f, taken, onSave, onCancel }: { field: BrandField; taken: (label: string, id?: string) => boolean; onSave: (label: string, help: string) => void; onCancel: () => void }) {
  const [label, setLabel] = useState(f.label);
  const [help, setHelp] = useState(f.help);
  const [tried, setTried] = useState(false);
  const error = !tried ? undefined : !label.trim() ? "Name the field." : taken(label, f.id) ? "A field with this name exists. Use another name." : undefined;
  return (
    <form
      noValidate
      className="flex flex-col gap-comfortable"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (!label.trim() || taken(label, f.id)) return;
        onSave(label.trim(), help.trim());
      }}
    >
      <FormField label="Label" value={label} onChange={(e) => setLabel(e.target.value)} error={error} />
      <FormField label="Help for operators" value={help} onChange={(e) => setHelp(e.target.value)} help={`Kind: ${kindLabel(f.kind)}. A field's kind can't change.`} />
      <div className="mt-tight flex justify-end gap-tight">
        <Button type="button" variant="tertiary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------ preview */

function Tile({ icon: Icon, label, className }: { icon: LucideIcon; label: string; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-inline rounded-card border border-line bg-subtle text-muted", className)}>
      <Icon size={18} strokeWidth={1.5} aria-hidden />
      <span className="px-tight text-center text-xs">{label}</span>
    </div>
  );
}

function Preview({ fields, venueId, onVenue }: { fields: BrandField[]; venueId: string; onVenue: (id: string) => void }) {
  const venue = VENUES.find((v) => v.id === venueId)!;

  return (
    <Section
      id="prev"
      title="Live preview"
      aside={
        <div className="w-56 max-w-full">
          <Select aria-label="Preview as" size="sm" value={venueId} options={VENUES.map((v) => ({ value: v.id, label: v.name }))} onChange={onVenue} />
        </div>
      }
    >
      {/* The marketplace's page is always light: re-assert the light tokens here. */}
      <div className="light rounded-sheet border border-line bg-surface p-comfortable">
        <div className="mx-auto max-w-md overflow-hidden rounded-card border border-hairline bg-card text-fg shadow-card">
          <div className="flex items-center gap-tight border-b border-hairline px-comfortable py-tight">
            <span aria-hidden className="flex gap-inline"><i className="size-2 rounded-full bg-line" /><i className="size-2 rounded-full bg-line" /><i className="size-2 rounded-full bg-line" /></span>
            <span className="mx-auto truncate rounded-full bg-subtle px-comfortable py-inline font-mono text-xs text-muted">turfly.app/venues/{venue.id.replace("ven_", "")}</span>
          </div>
          <div className="flex flex-col gap-section pb-section [&>h3:first-child]:pt-section">
            {fields.length === 0 && <p className="p-section text-sm text-muted">No fields on the page.</p>}
            {fields.map((f) => (
              <PreviewField key={f.id} field={f} venueName={venue.name} about={venue.tagline} />
            ))}
          </div>
        </div>
      </div>
      <p className="text-sm text-muted">When a venue changes its page, your server gets <code className="font-mono text-xs">venue.branding_updated</code>.</p>
    </Section>
  );
}

function PreviewField({ field: f, venueName, about }: { field: BrandField; venueName: string; about: string }) {
  const pad = "px-section";
  const title = <h3 className="mb-tight text-sm font-semibold">{f.label}</h3>;

  if (f.id === "bf_name") return <h3 className={cn(pad, "text-xl font-semibold tracking-title")}>{venueName}</h3>;
  if (f.id === "bf_cover") return <Tile icon={ImageIcon} label={f.label} className="h-36 rounded-none border-x-0 border-t-0" />;
  if (f.id === "bf_logo") return <div className={pad}><Tile icon={ImageIcon} label={f.label} className="size-16 -mt-10 bg-card" /></div>;

  switch (f.kind) {
    case "text":
      return (
        <div className={pad}>
          <p className="text-xs text-muted">{f.label}</p>
          <p className="text-base">Sample text for {f.label.toLowerCase()}</p>
        </div>
      );
    case "long_text":
      return (
        <div className={pad}>
          {title}
          <p className="text-base">{f.id === "bf_about" ? about : <>A short paragraph with <strong className="font-semibold">bold text</strong> and a list below.</>}</p>
          {f.id !== "bf_about" && <ul className="mt-inline list-disc pl-section text-base"><li>First point</li><li>Second point</li></ul>}
        </div>
      );
    case "image":
      return <div className={pad}>{title}<Tile icon={ImageIcon} label={f.label} className="h-28" /></div>;
    case "gallery":
      return (
        <div className={pad}>
          {title}
          <div className="grid grid-cols-3 gap-tight">
            {[1, 2, 3].map((n) => <Tile key={n} icon={Images} label={`${n}`} className="aspect-square" />)}
          </div>
        </div>
      );
    case "list": {
      const items = f.id === "bf_facilities" ? ["Floodlights", "Showers", "Parking"] : ["First item", "Second item", "Third item"];
      return (
        <div className={pad}>
          {title}
          <ul className="flex flex-wrap gap-tight">
            {items.map((i) => <li key={i} className="rounded-full border border-line bg-subtle px-comfortable py-inline text-sm">{i}</li>)}
          </ul>
        </div>
      );
    }
    case "link":
      return (
        <div className={pad}>
          {title}
          <span className="inline-flex items-center gap-inline text-base font-medium text-brand-foreground underline underline-offset-2">
            <MapPin size={16} aria-hidden /> {f.id === "bf_map" ? "Open in maps" : "example.com/page"}
          </span>
        </div>
      );
  }
}
