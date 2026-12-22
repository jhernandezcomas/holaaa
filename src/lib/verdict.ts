/**
 * Repair-or-replace scoring shared by the Free Diagnosis page and the home "Repair or replace?" tool,
 * so both always give the same answer. Orientation only: a technician's inspection decides.
 */
export type Verdict = 'tuneup' | 'plan' | 'repair' | 'compare' | 'replace';
export type ReasonKey = 'healthy' | 'healthyOld' | 'young' | 'old' | 'r22' | 'repeat' | 'ice' | 'humid' | 'leak' | 'rumble';
export interface VerdictInput { equipment: string; age: number | null; symptoms: string[]; r22: boolean }

export function scoreVerdict({ equipment, age, symptoms: sym, r22 }: VerdictInput) {
  const reasons: ReasonKey[] = [];
  let pts = 0;
  const wh = equipment === 'waterheater';
  const life = wh ? 10 : equipment === 'minisplit' ? 15 : 14;
  if (age !== null) {
    if (age >= life) { pts += 2; reasons.push('old'); }
    else if (age >= life - 4) pts += 1;
    else if (age <= 5) { pts -= 1; reasons.push('young'); }
  }
  if (wh) {
    if (sym.includes('leak')) { pts += 6; reasons.push('leak'); }
    if (sym.includes('rusty') && (age ?? 0) >= 8) pts += 1;
    if (sym.includes('rumble')) reasons.push('rumble');
  } else {
    if (r22) { pts += 2; reasons.push('r22'); }
    if (sym.includes('repeat')) { pts += 1; reasons.push('repeat'); }
    if (sym.includes('bills') && (age ?? 0) >= 10) pts += 1;
    if (sym.includes('ice')) reasons.push('ice');
    if (sym.includes('humid')) reasons.push('humid');
  }
  const quiet = !sym.length && pts < 3;
  // no symptoms but at or past its typical life: maintain it now, budget for the replacement
  const verdict: Verdict = quiet ? (reasons.includes('old') ? 'plan' : 'tuneup') : pts >= 4 ? 'replace' : pts >= 2 ? 'compare' : 'repair';
  if (verdict === 'tuneup') reasons.unshift('healthy');
  if (verdict === 'plan') reasons.unshift('healthyOld');
  return { verdict, reasons, pts };
}
