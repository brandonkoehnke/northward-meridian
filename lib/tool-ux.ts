/** Pure interaction helpers. Domain models still own the calculation and its limits. */
export type ToolLocale = 'en' | 'es';
export type NumberRules = { min?: number; max?: number; integer?: boolean };
export type NumberIssue = 'missing' | 'invalid' | 'below' | 'above' | 'integer';
export type NumberRead = { value: number; issue: null } | { value: null; issue: NumberIssue };

export function readToolNumber(draft: string, rules: NumberRules = {}): NumberRead {
  const text = draft.trim();
  if (!text) return { value: null, issue: 'missing' };
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text)) return { value: null, issue: 'invalid' };
  const value = Number(text);
  if (!Number.isFinite(value)) return { value: null, issue: 'invalid' };
  if (rules.min !== undefined && value < rules.min) return { value: null, issue: 'below' };
  if (rules.max !== undefined && value > rules.max) return { value: null, issue: 'above' };
  if (rules.integer && !Number.isInteger(value)) return { value: null, issue: 'integer' };
  return { value, issue: null };
}

export function numberIssueText(issue: NumberIssue | null, rules: NumberRules, locale: ToolLocale = 'en'): string | undefined {
  if (!issue) return undefined;
  const es = locale === 'es';
  switch (issue) {
    case 'missing': return es ? 'Introduce un valor.' : 'Enter a value.';
    case 'invalid': return es ? 'Introduce un número válido y finito.' : 'Enter a valid, finite number.';
    case 'below': return es ? `Introduce ${rules.min} o más.` : `Enter ${rules.min} or more.`;
    case 'above': return es ? `Introduce ${rules.max} o menos.` : `Enter ${rules.max} or less.`;
    case 'integer': return es ? 'Introduce un número entero.' : 'Enter a whole number.';
  }
}

export const toolText = {
  en: {
    methodology: 'How this is calculated', assumptions: 'Assumptions and limits', example: 'Worked example',
    presets: 'Try an example scenario', presetHelp: 'Loading an example replaces all inputs in this tool. Reset restores the original example.',
    changed: 'Fields changed:', unchanged: 'The inputs already match this example.', loaded: 'Example loaded.',
    reset: 'Reset example', copy: 'Copy summary', copyFormula: 'Copy formula', copied: 'Copied.',
    copyFailed: 'Could not copy automatically. Select and copy the visible text manually.',
    summary: 'Summary to copy', privacy: 'Privacy and processing',
    copyPrivacy: 'The summary may contain entered values. Copy only if you want them on your clipboard.',
  },
  es: {
    methodology: 'Cómo se calcula', assumptions: 'Supuestos y límites', example: 'Ejemplo resuelto',
    presets: 'Prueba un escenario de ejemplo', presetHelp: 'Cargar un ejemplo sustituye todos los datos de esta herramienta. Restablecer recupera el ejemplo inicial.',
    changed: 'Campos modificados:', unchanged: 'Los datos ya coinciden con este ejemplo.', loaded: 'Ejemplo cargado.',
    reset: 'Restablecer ejemplo', copy: 'Copiar resumen', copyFormula: 'Copiar fórmula', copied: 'Copiado.',
    copyFailed: 'No se pudo copiar automáticamente. Selecciona y copia el texto visible de forma manual.',
    summary: 'Resumen para copiar', privacy: 'Privacidad y procesamiento',
    copyPrivacy: 'El resumen puede incluir datos introducidos. Cópialo solo si deseas tenerlos en el portapapeles.',
  },
} as const;

/** Labels describe actual changed fields, never their private values. */
export function describePresetChanges<K extends string>(before: Record<K, string>, after: Record<K, string>, fields: readonly { key: K; label: string }[], locale: ToolLocale = 'en') {
  const changed = fields.filter(({key}) => before[key] !== after[key]).map(({label}) => label);
  const t = toolText[locale];
  return changed.length ? `${t.loaded} ${t.changed} ${changed.join('; ')}.` : t.unchanged;
}

/** Only successful writes count as success; no hidden textarea or persistence fallback. */
export async function copyToolText(text: string, writer?: (text: string) => Promise<void>): Promise<boolean> {
  if (!text || !writer) return false;
  try { await writer(text); return true; } catch { return false; }
}
