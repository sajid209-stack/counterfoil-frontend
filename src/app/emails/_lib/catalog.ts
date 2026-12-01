import {
  SYSTEM_EMAIL_GROUPS,
  SYSTEM_EMAIL_KINDS,
  SYSTEM_EMAIL_META,
  SYSTEM_EMAIL_TRIGGER,
  SYSTEM_GROUP_LABEL,
  renderSystemEmail,
  sampleSystemData,
  type SystemEmailData,
  type SystemEmailGroup,
  type SystemEmailKind,
} from "@/lib/systemEmails";

/** Who the e-mails say they are from. */
export const FROM = "Counterfoil <hello@counterfoil.app>";
export const FROM_NAME = "Counterfoil";

export const isKind = (k: string): k is SystemEmailKind => (SYSTEM_EMAIL_KINDS as string[]).includes(k);

export const groupOfKind = (kind: SystemEmailKind): SystemEmailGroup =>
  SYSTEM_EMAIL_GROUPS.find((g) => g.kinds.includes(kind))!.key;

export const emailName = (k: SystemEmailKind) => SYSTEM_EMAIL_META[k].name;
export const emailTo = (k: SystemEmailKind) => SYSTEM_EMAIL_META[k].to;
export const emailCritical = (k: SystemEmailKind) => !!SYSTEM_EMAIL_META[k].critical;
export const emailTrigger = (k: SystemEmailKind) => SYSTEM_EMAIL_TRIGGER[k];
export const groupLabel = (g: SystemEmailGroup) => SYSTEM_GROUP_LABEL[g];
export { SYSTEM_EMAIL_GROUPS, SYSTEM_EMAIL_KINDS };
export type { SystemEmailKind, SystemEmailGroup };

/** The whole library in one reading order, for Previous / Next. */
export const ORDER: SystemEmailKind[] = SYSTEM_EMAIL_KINDS;

/** Render once per kind and mode; a library page asks for the same e-mail often. */
const cache = new Map<string, ReturnType<typeof renderSystemEmail>>();
export function renderKind(kind: SystemEmailKind, dark = false) {
  const key = `${kind}:${dark ? "d" : "l"}`;
  let r = cache.get(key);
  if (!r) {
    r = renderSystemEmail(kind, sampleSystemData(), { dark });
    cache.set(key, r);
  }
  return r;
}

/**
 * Which sample values an e-mail uses. Each value is swapped for a marker, the
 * e-mail rendered, and the markers that appear are the variables. Falls back to
 * looking for the sample value itself if the renderer chokes on a marker.
 */
export interface Variable {
  key: string;
  sample: string;
}
const varCache = new Map<SystemEmailKind, Variable[]>();
export function variablesOf(kind: SystemEmailKind): Variable[] {
  const hit = varCache.get(kind);
  if (hit) return hit;
  const real = sampleSystemData();
  const flat: [string, string][] = [];
  for (const [k, v] of Object.entries(real)) {
    if (typeof v === "string") flat.push([k, v]);
    else for (const [k2, v2] of Object.entries(v)) flat.push([`summary.${k2}`, v2 as string]);
  }
  let used: string[] = [];
  try {
    const marked = structuredClone(real) as SystemEmailData;
    const rec = marked as unknown as Record<string, unknown>;
    for (const [k, v] of Object.entries(real)) {
      if (typeof v === "string") rec[k] = `@@${k}@@`;
    }
    for (const k2 of Object.keys(real.summary)) (marked.summary as Record<string, string>)[k2] = `@@summary.${k2}@@`;
    const out = renderSystemEmail(kind, marked, {});
    used = flat.map(([k]) => k).filter((k) => out.html.includes(`@@${k}@@`) || out.text.includes(`@@${k}@@`) || out.subject.includes(`@@${k}@@`));
  } catch {
    const out = renderKind(kind);
    used = flat.filter(([, v]) => v && (out.text.includes(v) || out.subject.includes(v))).map(([k]) => k);
  }
  const list = flat.filter(([k]) => used.includes(k)).map(([key, sample]) => ({ key, sample }));
  varCache.set(kind, list);
  return list;
}
