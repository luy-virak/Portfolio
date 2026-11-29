export type InquiryPurpose = 'Internship / Role' | 'Project Inquiry' | 'Say Hello';

export interface ContactDispatchRequest {
  name: string;
  email: string;
  purpose: InquiryPurpose;
  message: string;
}

export interface ContactDispatchResponse {
  ok: boolean;
  receiptId: string;
  sender: string;
  purpose: InquiryPurpose;
  receivedAt: string;
}

export interface ApiErrorResponse {
  ok: false;
  error: string;
}

export interface HealthCheckResponse {
  ok: true;
  service: string;
  version: string;
  timestamp: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_PURPOSES: InquiryPurpose[] = ['Internship / Role', 'Project Inquiry', 'Say Hello'];

export function validateContactPayload(
  payload: unknown
): { valid: true; data: ContactDispatchRequest } | { valid: false; error: string } {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, error: 'Invalid JSON request body.' };
  }

  const record = payload as Record<string, unknown>;
  const name = typeof record.name === 'string' ? record.name.trim() : '';
  const email = typeof record.email === 'string' ? record.email.trim() : '';
  const message = typeof record.message === 'string' ? record.message.trim() : '';
  const purpose = record.purpose as InquiryPurpose;

  if (name.length < 2 || name.length > 80) {
    return { valid: false, error: 'Name must be between 2 and 80 characters.' };
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 120) {
    return { valid: false, error: 'Please provide a valid email address.' };
  }
  if (!VALID_PURPOSES.includes(purpose)) {
    return { valid: false, error: 'Invalid inquiry purpose.' };
  }
  if (message.length < 4 || message.length > 2000) {
    return { valid: false, error: 'Message must be between 4 and 2000 characters.' };
  }

  return {
    valid: true,
    data: { name, email, purpose, message },
  };
}
