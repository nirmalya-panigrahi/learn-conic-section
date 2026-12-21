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
  [/\+-/g, '±'],
  [/\bpi\b/g, 'π'],
  [/\btheta\b/g, 'θ'],
  [/\bphi\b/g, 'φ'],
  [/\balpha\b/g, 'α'],
  [/\bbeta\b/g, 'β'],
  [/\bgamma\b/g, 'γ'],
  [/\blambda\b/g, 'λ'],
  [/\bmu\b/g, 'μ'],
  [/\brho\b/g, 'ρ'],
  [/\bomega\b/g, 'ω'],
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
  // Prime notation on single capital or lowercase math letters: A', P', a'
  [/\b([A-Za-z])'/g, '$1′'],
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
  // 3) _digits explicit subscript
  // 4,5,6,7) Compound subscripted segment (e.g., F1F2, O1O2, P1P2, A1B2)
  // 8,9,10) Point + subscripted focus/center (e.g., PF1, PF2, OF1, MF2)
  // 11,12) Single variable + numeric subscript (e.g., F1, t2, x0, theta1, r1, a1)
  // 13) Single variable + prime immediately before ^ or _ (e.g., a^2, x^2, S^2, a′^2)
  // 14) Primed chord or primed single variable (e.g., A′B′, P′, a′)
  // 15) Uppercase chord/point pairs (e.g., PA, PB, BC, ABC, PF, PQ, MX, MY)
  // 16) Standalone math operators
  const regex =
    /\^\(([^)]+)\)|\^([−-]?\d+(?:\/\d+)?|[a-zA-Z])|_(\d+)|\b([A-Z])(\d+)([A-Z])(\d+)\b|\b([A-Z])([A-Z])(\d+)(?![A-Za-z])|\b(θ|φ|α|β|γ|λ|μ|ρ|ω|[A-Za-z])(\d+)(?![A-Za-z])|\b([A-Za-z]′?)(?=[_^])|\b([A-Z]′[A-Z]′?|[A-Za-z]′)|\b([A-Z]{2,4})\b|([=·±≤≥≠⇔⇒→↔√∞∑∏∠△⊙∈∀−])/g;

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
      tokens.push({ kind: 'sub', value: match[3] });
    } else if (
      match[4] !== undefined &&
      match[5] !== undefined &&
      match[6] !== undefined &&
      match[7] !== undefined
    ) {
      tokens.push({ kind: 'var', value: match[4] });
      tokens.push({ kind: 'sub', value: match[5] });
      tokens.push({ kind: 'var', value: match[6] });
      tokens.push({ kind: 'sub', value: match[7] });
    } else if (match[8] !== undefined && match[9] !== undefined && match[10] !== undefined) {
      tokens.push({ kind: 'var', value: match[8] + match[9] });
      tokens.push({ kind: 'sub', value: match[10] });
    } else if (match[11] !== undefined && match[12] !== undefined) {
      tokens.push({ kind: 'var', value: match[11] });
      tokens.push({ kind: 'sub', value: match[12] });
    } else if (match[13] !== undefined) {
      tokens.push({ kind: 'var', value: match[13] });
    } else if (match[14] !== undefined) {
      tokens.push({ kind: 'var', value: match[14] });
    } else if (match[15] !== undefined) {
      if (UPRIGHT_ACRONYMS.has(match[15])) {
        tokens.push({ kind: 'text', value: match[15] });
      } else {
        tokens.push({ kind: 'var', value: match[15] });
      }
    } else if (match[16] !== undefined) {
      tokens.push({ kind: 'op', value: match[16] });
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
    /([\dA-Za-z′θφαβγλμρω)\]])-([\dA-Za-zθφαβγλμρω(])/g,
    '$1−$2'
  );
  const tokens: MathToken[] = [];

  const regex =
    /\^\(([^)]+)\)|\^([−-]?\d+(?:\/\d+)?|[a-zA-Z])|_(\d+)|(θ|φ|α|β|γ|λ|μ|ρ|ω|[A-Za-z])(\d+)|([A-Za-z]′?)|([=·±≤≥≠⇔⇒→↔√∞∑∏∠△⊙∈∀−+])/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  // First pass: capture multi-letter words safely so "cos", "sin", "area", "const" stay upright
  const eqRegex =
    /\^\(([^)]+)\)|\^([−-]?\d+(?:\/\d+)?|[a-zA-Z])|_(\d+)|(θ|φ|α|β|γ|λ|μ|ρ|ω|[A-Za-z])(\d+)|([A-Za-z]+′?)|([θφαβγλμρω])|([=·±≤≥≠⇔⇒→↔√∞∑∏∠△⊙∈∀−+])/g;
  void regex;

  while ((match = eqRegex.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', value: normalized.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      tokens.push({ kind: 'sup', value: normalizeExponent(match[1]) });
    } else if (match[2] !== undefined) {
      tokens.push({ kind: 'sup', value: normalizeExponent(match[2]) });
    } else if (match[3] !== undefined) {
      tokens.push({ kind: 'sub', value: match[3] });
    } else if (match[4] !== undefined && match[5] !== undefined) {
      tokens.push({ kind: 'var', value: match[4] });
      tokens.push({ kind: 'sub', value: match[5] });
    } else if (match[6] !== undefined) {
      const word = match[6];
      const base = word.replace(/′$/, '');
      if (KNOWN_UPRIGHT_WORDS.has(base) || UPRIGHT_ACRONYMS.has(base)) {
        tokens.push({ kind: 'text', value: word });
      } else if (base.length <= 3) {
        tokens.push({ kind: 'var', value: word });
      } else {
        tokens.push({ kind: 'text', value: word });
      }
    } else if (match[7] !== undefined) {
      tokens.push({ kind: 'var', value: match[7] });
    } else if (match[8] !== undefined) {
      tokens.push({ kind: 'op', value: match[8] });
    }
    lastIndex = eqRegex.lastIndex;
  }

  if (lastIndex < normalized.length) {
    tokens.push({ kind: 'text', value: normalized.slice(lastIndex) });
  }

  return tokens;
}
