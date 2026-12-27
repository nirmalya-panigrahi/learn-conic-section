export type MathToken =
  | { kind: 'text'; value: string }
  | { kind: 'var'; value: string }
  | { kind: 'sup'; value: string }
  | { kind: 'sub'; value: string }
  | { kind: 'op'; value: string };

const UNICODE_REPLACEMENTS: ReadonlyArray<[RegExp, string]> = [
  [/<=>/g, ' ⇔ '],
  [/<->/g, ' ↔ '],
  [/=>/g, ' ⇒ '],
  [/->/g, ' → '],
  [/<=/g, ' ≤ '],
  [/>=/g, ' ≥ '],
  [/!=/g, ' ≠ '],
  [/\s+~=\s+/g, ' ≅ '],
  [/\s+\|\|\s+/g, ' ∥ '],
  [/\s+cap\s+/g, ' ∩ '],
  [/\s+cup\s+/g, ' ∪ '],
  [/\s+perp\s+/g, ' ⊥ '],
  [/\+-/g, '±'],
  [/(?<![A-Za-z])pi(?![A-Za-z])/g, 'π'],
  [/(?<![A-Za-z])theta(?![A-Za-z])/g, 'θ'],
  [/(?<![A-Za-z])phi(?![A-Za-z])/g, 'φ'],
  [/(?<![A-Za-z])alpha(?![A-Za-z])/g, 'α'],
  [/(?<![A-Za-z])beta(?![A-Za-z])/g, 'β'],
  [/(?<![A-Za-z])gamma(?![A-Za-z])/g, 'γ'],
  [/(?<![A-Za-z])delta(?![A-Za-z])/g, 'δ'],
  [/(?<![A-Za-z])Delta(?![A-Za-z])/g, 'Δ'],
  [/(?<![A-Za-z])epsilon(?![A-Za-z])/g, 'ε'],
  [/(?<![A-Za-z])lambda(?![A-Za-z])/g, 'λ'],
  [/(?<![A-Za-z])mu(?![A-Za-z])/g, 'μ'],
  [/(?<![A-Za-z])rho(?![A-Za-z])/g, 'ρ'],
  [/(?<![A-Za-z])omega(?![A-Za-z])/g, 'ω'],
  [/(?<![A-Za-z])Omega(?![A-Za-z])/g, 'Ω'],
  [/\binfinity\b/g, '∞'],
  [/\bsqrt\(/g, '√('],
  [/\bsum\(/g, '∑('],
  [/\bprod\(/g, '∏('],
  [/\bangle\s+/g, '∠'],
  [/\btriangle\s+/g, '△'],
  [/\bcircle\(/g, '⊙('],
  [/\bcircumcircle\(/g, '⊙('],
  // Replace raw ASCII subtraction separated by spaces with true minus sign (protects hyphenated English words)
  [/(\s)-(\s)/g, '$1−$2'],
  // Multiplication: ASCII * between numbers/variables/parens -> centered dot
  [/\s*\*\s*/g, ' · '],
  // Prime notation on math letters, Greek symbols, or digits (e.g. A'B', PA', a'^2, omega0')
  // while preserving English possessives and contractions (e.g. Pascal's, I'm, A's)
  [/([A-Z])'(?![a-z])/g, '$1′'],
  [/(?<![A-Za-z])([a-zωΩθφαβγδΔελμρ])'(?![a-z])/g, '$1′'],
  [/([0-9])'(?![A-Za-z])/g, '$1′'],
  // Clean doubled spaces created by operator replacements
  [/ {2,}/g, ' '],
];

const SUPER_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '−',
};

const SUB_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
};

const UPRIGHT_ACRONYMS = new Set([
  'IMO',
  'INMO',
  'ISL',
  'DIT',
  'NOT',
  'PDF',
  'SVG',
  'URL',
  'USA',
  'USAMO',
  'EGMO',
  'RMM',
  'APMO',
  'BMO',
  'CMO',
  'JMO',
  'AIME',
  'AMC',
  'OK',
  'OR',
  'IF',
  'IS',
  'IN',
  'AT',
  'TO',
  'ON',
  'BY',
  'OF',
  'AS',
  'NO',
  'AN',
  'SO',
  'UP',
  'IT',
  'DO',
  'GO',
  'VS',
  'LHS',
  'RHS',
  'GCD',
  'LCM',
  'AM',
  'GM',
  'HM',
  'II',
  'III',
  'IV',
]);

const KNOWN_UPRIGHT_WORDS = new Set([
  'sin',
  'cos',
  'tan',
  'cot',
  'sec',
  'csc',
  'log',
  'ln',
  'exp',
  'mod',
  'iff',
  'max',
  'min',
  'arg',
  'conj',
  'area',
  'Area',
  'dist',
  'Pow',
  'det',
  'const',
  'line',
  'perp',
  'directrix',
  'tangent',
  'ellipse',
  'parabola',
  'hyperbola',
  'circle',
  'vertex',
  'focus',
  'chord',
  'mid',
  'seg',
  'eq',
  'dir',
  'Simson',
  'Steiner',
  'Fregier',
  'Pedal',
  'of',
  'in',
  'on',
  'to',
  'at',
  'by',
  'is',
  'or',
  'and',
  'the',
  'for',
  'with',
  'from',
]);

/**
 * Normalizes raw ASCII mathematical notation from the JSON spec into
 * publication-grade symbols (·, −, ≤, ≥, ≠, ⇔, ⇒, →, π, θ, √, ∞, ′, etc.).
 */
export function normalizeMathSymbols(input: string): string {
  if (!input) return '';
  let out = input;
  for (const [pattern, replacement] of UNICODE_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  // Convert unicode pre-composed superscripts/subscripts back to structured markers
  out = out.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^${Array.from(m, (c) => SUPER_MAP[c] ?? c).join('')}`);
  out = out.replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, (m) => `_${Array.from(m, (c) => SUB_MAP[c] ?? c).join('')}`);
  // Tighten spaces around explicit multiplication dots already normalized
  return out.trim();
}

function normalizeExponent(exp: string): string {
  return exp.replace(/^-/, '−').replace(/\*/g, '·');
}

function normalizeSubscript(sub: string): string {
  return sub.replace(/-/g, '−').replace(/\*/g, '·');
}

/**
 * Parses a prose or mixed theorem string containing math expressions into
 * structured tokens for rendering with true HTML <sup>, <sub>, italic
 * variables/chords, and Unicode operators while leaving English words intact.
 */
export function tokenizeMathText(raw: string): MathToken[] {
  if (!raw) return [];
  const normalized = normalizeMathSymbols(raw);
  const tokens: MathToken[] = [];

  // Ordered matching groups:
  // 1) ^(expr) exponent
  // 2) ^simple exponent
  // 3) _{expr} braced subscript (e.g., C_{k-1})
  // 4) _digits explicit numeric subscript (e.g., X_56, C_1)
  // 5) _([a-z]{1,2}) lowercase subscript before uppercase/non-letter (e.g., omega_a, M_aM_b, theta_ij)
  // 6) _([A-Z]) uppercase subscript (e.g., T_A, D_A, M_BT, x_P)
  // 7,8,9,10) Compound subscripted segment (e.g., F1F2, O1O2, P1P2, A1B2)
  // 11,12,13) Point + subscripted focus/center (e.g., PF1, PF2, OF1, MF2)
  // 14,15) Single variable + numeric subscript (e.g., F1, t2, x0, theta1, r1, a1)
  // 16) Variable or Greek symbol immediately before ^ or _ (e.g., a^2, ω_a, M_a, AH_a)
  // 17) Primed chord or primed single variable (e.g., A′B′, P′, a′, ω0′)
  // 18) Uppercase chord/point pairs not followed by _ (e.g., PA, PB, BC, ABC, PF, PQ, MX, MY)
  // 19) Standalone Greek symbol
  // 20) Standalone math operators
  const regex =
    /\^\(([^)]+)\)|\^([−-]?\d+(?:\/\d+)?|[a-zA-Z])|_\{([^}]+)\}|_(\d+)|_([a-z]{1,2})(?=[A-Z_]|[^A-Za-z]|$)|_([A-Z])(?=[A-Z_]|[^A-Za-z]|$)|\b([A-Z])(\d+)([A-Z])(\d+)\b|\b([A-Z])([A-Z])(\d+)(?![A-Za-z])|\b([θφαβγδΔελμρωΩ]|[A-Za-z])(\d+)(?![A-Za-z])|([A-Z]{1,2}|[a-zθφαβγδΔελμρωΩ]′?)(?=[_^])|\b([A-Z]′[A-Z]′?|[A-Za-zωΩθφαβγδΔελμρ]′)|\b([A-Z]{2,4})\b|([θφαβγδΔελμρωΩ])|([=·±≤≥≠⇔⇒→↔√∞∑∏∠△⊙∈∀−∩∪⊥≅∥])/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', value: normalized.slice(lastIndex, match.index) });
    }

    if (match[1] !== undefined) {
      tokens.push({ kind: 'sup', value: normalizeExponent(match[1]) });
    } else if (match[2] !== undefined) {
      tokens.push({ kind: 'sup', value: normalizeExponent(match[2]) });
    } else if (match[3] !== undefined) {
      tokens.push({ kind: 'sub', value: normalizeSubscript(match[3]) });
    } else if (match[4] !== undefined) {
      tokens.push({ kind: 'sub', value: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ kind: 'sub', value: match[5] });
    } else if (match[6] !== undefined) {
      tokens.push({ kind: 'sub', value: match[6] });
    } else if (
      match[7] !== undefined &&
      match[8] !== undefined &&
      match[9] !== undefined &&
      match[10] !== undefined
    ) {
      tokens.push({ kind: 'var', value: match[7] });
      tokens.push({ kind: 'sub', value: match[8] });
      tokens.push({ kind: 'var', value: match[9] });
      tokens.push({ kind: 'sub', value: match[10] });
    } else if (match[11] !== undefined && match[12] !== undefined && match[13] !== undefined) {
      tokens.push({ kind: 'var', value: match[11] + match[12] });
      tokens.push({ kind: 'sub', value: match[13] });
    } else if (match[14] !== undefined && match[15] !== undefined) {
      tokens.push({ kind: 'var', value: match[14] });
      tokens.push({ kind: 'sub', value: match[15] });
    } else if (match[16] !== undefined) {
      tokens.push({ kind: 'var', value: match[16] });
    } else if (match[17] !== undefined) {
      tokens.push({ kind: 'var', value: match[17] });
    } else if (match[18] !== undefined) {
      if (UPRIGHT_ACRONYMS.has(match[18])) {
        tokens.push({ kind: 'text', value: match[18] });
      } else {
        tokens.push({ kind: 'var', value: match[18] });
      }
    } else if (match[19] !== undefined) {
      tokens.push({ kind: 'var', value: match[19] });
    } else if (match[20] !== undefined) {
      tokens.push({ kind: 'op', value: match[20] });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < normalized.length) {
    tokens.push({ kind: 'text', value: normalized.slice(lastIndex) });
  }

  return tokens;
}

/**
 * Formats a standalone equation string (where single letters like a, b, x, y, t
 * and short geometric labels are variables, and binary hyphens become minus signs).
 */
export function tokenizeEquation(raw: string): MathToken[] {
  if (!raw) return [];
  // In pure equation mode, convert compact binary subtraction like "d^2-r^2" to "d^2−r^2"
  const normalized = normalizeMathSymbols(raw).replace(
    /([\dA-Za-z′θφαβγδΔελμρωΩ)\]])-([\dA-Za-zθφαβγδΔελμρωΩ(])/g,
    '$1−$2'
  );
  const tokens: MathToken[] = [];

  const eqRegex =
    /\^\(([^)]+)\)|\^([−-]?\d+(?:\/\d+)?|[a-zA-Z])|_\{([^}]+)\}|_(\d+)|_([a-z]{1,2})(?=[A-Z_]|[^A-Za-z]|$)|_([A-Z])(?=[A-Z_]|[^A-Za-z]|$)|([θφαβγδΔελμρωΩ]|[A-Za-z])(\d+)|([A-Za-z]+′?)|([θφαβγδΔελμρωΩ])|([=·±≤≥≠⇔⇒→↔√∞∑∏∠△⊙∈∀−+∩∪⊥≅∥])/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = eqRegex.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', value: normalized.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      tokens.push({ kind: 'sup', value: normalizeExponent(match[1]) });
    } else if (match[2] !== undefined) {
      tokens.push({ kind: 'sup', value: normalizeExponent(match[2]) });
    } else if (match[3] !== undefined) {
      tokens.push({ kind: 'sub', value: normalizeSubscript(match[3]) });
    } else if (match[4] !== undefined) {
      tokens.push({ kind: 'sub', value: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ kind: 'sub', value: match[5] });
    } else if (match[6] !== undefined) {
      tokens.push({ kind: 'sub', value: match[6] });
    } else if (match[7] !== undefined && match[8] !== undefined) {
      tokens.push({ kind: 'var', value: match[7] });
      tokens.push({ kind: 'sub', value: match[8] });
    } else if (match[9] !== undefined) {
      const word = match[9];
      const base = word.replace(/′$/, '');
      if (KNOWN_UPRIGHT_WORDS.has(base) || UPRIGHT_ACRONYMS.has(base)) {
        tokens.push({ kind: 'text', value: word });
      } else if (base.length <= 3) {
        tokens.push({ kind: 'var', value: word });
      } else {
        tokens.push({ kind: 'text', value: word });
      }
    } else if (match[10] !== undefined) {
      tokens.push({ kind: 'var', value: match[10] });
    } else if (match[11] !== undefined) {
      tokens.push({ kind: 'op', value: match[11] });
    }
    lastIndex = eqRegex.lastIndex;
  }

  if (lastIndex < normalized.length) {
    tokens.push({ kind: 'text', value: normalized.slice(lastIndex) });
  }

  return tokens;
}
