export interface ContactFormData {
  name: string;
  email: string;
  intent: string;
  message: string;
  honeypot?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  sanitizedData?: ContactFormData;
}

const PASSCODE_PEPPER = 'emrul_portfolio_vault_v2::';

/**
 * Pure TypeScript SHA-256 implementation (works synchronously in Browser & Node).
 */
export function sha256Hex(ascii: string): string {
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount));

  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';

  const words: number[] = [];
  const utf8 = unescape(encodeURIComponent(ascii));
  const asciiBitLength = utf8.length * 8;

  let hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, number> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = candidate;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  let padded = utf8 + '\x80';
  while ((padded.length % 64) - 56) padded += '\x00';

  for (let i = 0; i < padded.length; i++) {
    const j = padded.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    hash = hash.slice(0, 8);

    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];

      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);

      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }

    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? 0 : '') + b.toString(16);
    }
  }
  return result;
}

/**
 * Constant-time string comparison to mitigate timing side-channel attacks.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    const charA = i < a.length ? a.charCodeAt(i) : 0;
    const charB = i < b.length ? b.charCodeAt(i) : 0;
    diff |= charA ^ charB;
  }
  return diff === 0;
}

/**
 * Hashes a secret owner passcode using salted SHA-256 so plaintext passcodes
 * are never stored in source code or browser localStorage.
 */
export function hashPasscode(rawPasscode: string): string {
  const normalized = (rawPasscode || '').trim();
  return `sha256:${sha256Hex(`${PASSCODE_PEPPER}${normalized}`)}`;
}

/**
 * Verifies a candidate input against the stored passcode hash.
 * If the stored value is already a sha256: hash, compares hashes in constant time.
 * Never falls back to any previous or hardcoded passcode once updated.
 */
export function verifyPasscode(candidate: string, storedHashOrLegacy: string): boolean {
  const trimmedCandidate = (candidate || '').trim();
  if (!trimmedCandidate || !storedHashOrLegacy) return false;

  if (storedHashOrLegacy.startsWith('sha256:')) {
    const candidateHash = hashPasscode(trimmedCandidate);
    return constantTimeEqual(candidateHash, storedHashOrLegacy);
  }

  // Legacy migration support if a raw string was previously saved before hashing
  return constantTimeEqual(trimmedCandidate, storedHashOrLegacy.trim());
}

/**
 * Sanitizes URLs to prevent XSS via javascript:, vbscript:, or data:text/html URIs.
 */
export function sanitizeUrl(url: string, allowDataAsset: boolean = false): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:text/html') ||
    lower.startsWith('data:application/javascript')
  ) {
    return '';
  }

  if (allowDataAsset) {
    if (
      lower.startsWith('data:image/') ||
      lower.startsWith('data:application/pdf') ||
      lower.startsWith('https://') ||
      lower.startsWith('http://') ||
      lower.startsWith('/')
    ) {
      return trimmed;
    }
    return '';
  }

  if (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('/')
  ) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

export function sanitizeText(text: string): string {
  return (text || '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>]/g, '')
    .trim();
}

export function validateContactForm(data: ContactFormData): ValidationResult {
  const errors: Record<string, string> = {};

  // Honeypot check
  if (data.honeypot && data.honeypot.trim().length > 0) {
    return {
      isValid: false,
      errors: { honeypot: 'Automated submission detected.' }
    };
  }

  const cleanName = sanitizeText(data.name || '');
  if (!cleanName || cleanName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (cleanName.length > 80) {
    errors.name = 'Name must be under 80 characters.';
  }

  const cleanEmail = (data.email || '').trim().toLowerCase();
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
  if (!cleanEmail || !emailRegex.test(cleanEmail)) {
    errors.email = 'Please provide a valid email address.';
  }

  const allowedIntents = [
    'Internship / Junior role',
    'Collaboration',
    'Mentorship',
    'Speaking / Community',
    'Other'
  ];
  if (!data.intent || !allowedIntents.includes(data.intent)) {
    errors.intent = 'Please select a valid purpose for contact.';
  }

  const cleanMessage = sanitizeText(data.message || '');
  if (!cleanMessage || cleanMessage.length < 15) {
    errors.message = 'Please provide a descriptive message (at least 15 characters).';
  } else if (cleanMessage.length > 2000) {
    errors.message = 'Message must be under 2000 characters.';
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    sanitizedData: isValid
      ? {
          name: cleanName,
          email: cleanEmail,
          intent: data.intent,
          message: cleanMessage
        }
      : undefined
  };
}

export class ClientRateLimiter {
  private lastSubmissionTime: number = 0;
  private readonly cooldownMs: number;

  constructor(cooldownSeconds: number = 30) {
    this.cooldownMs = cooldownSeconds * 1000;
  }

  canSubmit(): boolean {
    const now = Date.now();
    return now - this.lastSubmissionTime >= this.cooldownMs;
  }

  recordSubmission(): void {
    this.lastSubmissionTime = Date.now();
  }

  getRemainingSeconds(): number {
    const elapsed = Date.now() - this.lastSubmissionTime;
    const remaining = this.cooldownMs - elapsed;
    return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
  }
}
