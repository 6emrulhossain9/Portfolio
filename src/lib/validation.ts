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

export function sanitizeText(text: string): string {
  return text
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
