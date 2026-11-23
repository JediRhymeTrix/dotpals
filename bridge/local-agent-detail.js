import { redactText } from './redact.js';

const fields = { title: 300, summary: 2000, detail: 300, command: 1200 };

/** Redact before clipping so a credential cannot evade a pattern at the preview boundary. */
export function detailText(value, max, options) {
  if (typeof value !== 'string' || value.length > 131_072) return '';
  return redactText(value, options).text
    .replace(/(\b(?:authorization:\s*bearer|bearer)\s+)[^\s"']+/gi, '$1[REDACTED]')
    .replace(/(\b(?:--)?(?:api[-_]?key|access[-_]?token|token|password|secret)(?:\s*[:=]\s*|\s+))(?:"[^"\r\n]*"|'[^'\r\n]*'|[^\s,;]+)/gi, '$1[REDACTED]')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
    .trim().slice(0, max);
}

export function cleanLocalDetail(detail, options) {
  const clean = {};
  for (const [key, limit] of Object.entries(fields)) {
    const value = detailText(detail?.[key], limit, options);
    if (value) clean[key] = value;
  }
  return Object.keys(clean).length ? clean : undefined;
}

/** Detail is rendered only in the desktop activity view, never in the shared entry. */
export function activityView(entry, desktop = false) {
  if (!entry?.localDetail) return entry;
  const { localDetail, ...shared } = entry;
  if (!desktop) return shared;
  const { command, ...display } = localDetail;
  return { ...shared, ...display, ...(command ? { body: { ...shared.body, command } } : {}) };
}