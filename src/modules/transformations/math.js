import { coeffLatex, decimalToFraction, numberLatex, gcd } from '../../lib/format.js';
import { piFractionLatex } from '../../lib/exact.js';

/** Exact period as a multiple of π. B is a decimal slider value. */
export function periodParts(B, base) {
  const f = decimalToFraction(Math.abs(B), 100) || { p: 1, q: 1 };
  const num = (base === 'tan' ? 1 : 2) * f.q;
  const den = f.p;
  const g = gcd(num, den);
  return { p: num / g, q: den / g };
}

export function periodLatex(B, base) {
  const { p, q } = periodParts(B, base);
  return piFractionLatex(p, q);
}

export function periodValue(B, base) {
  return (base === 'tan' ? Math.PI : Math.PI * 2) / Math.abs(B);
}

/** Asymptote x = C + (π/2 + kπ)/B as an exact multiple of π. */
export function asymptoteLatex(k, C, B) {
  const cf = decimalToFraction(C / Math.PI, 24) || { p: 0, q: 1 };
  const bf = decimalToFraction(Math.abs(B), 100) || { p: 1, q: 1 };
  const den = cf.q * 2 * bf.p;
  const num = cf.p * 2 * bf.p + (2 * k + 1) * bf.q * cf.q;
  const g = gcd(Math.abs(num), den);
  return piFractionLatex(num / g, den / g);
}

export function asymptoteValue(k, C, B) {
  return C + (Math.PI / 2 + k * Math.PI) / B;
}

export function formulaLatex(base, A, B, C, D) {
  const a = coeffLatex(A);
  const b = Math.abs(B - 1) < 1e-9 ? '' : numberLatex(B);
  const cTex = Math.abs(C) < 1e-9 ? null : piFractionLatex(Math.round((C / Math.PI) * 12), 12);
  const inner = cTex
    ? `${b}\\left(x ${C > 0 ? '-' : '+'} ${cTex.replace('-', '')}\\right)`
    : `${b}x`;
  const d = Math.abs(D) < 1e-9 ? '' : `${D > 0 ? '+' : '-'}${numberLatex(Math.abs(D))}`;
  return `y = ${a}\\${base}\\left(${inner}\\right)${d}`;
}

export function baseFn(base) {
  if (base === 'cos') return Math.cos;
  if (base === 'tan') return Math.tan;
  return Math.sin;
}
