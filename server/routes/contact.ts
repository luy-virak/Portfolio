import {
  ApiErrorResponse,
  ContactDispatchResponse,
  validateContactPayload,
} from '../../shared/types/api';
import { jsonResponse } from '../middleware/cors';

export async function handleContactRequest(request: Request): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    const err: ApiErrorResponse = { ok: false, error: 'Malformed JSON body.' };
    return jsonResponse(err, 400);
  }

  const validation = validateContactPayload(rawBody);
  if (!validation.valid) {
    const err: ApiErrorResponse = { ok: false, error: validation.error };
    return jsonResponse(err, 422);
  }

  const { name, purpose } = validation.data;
  const receiptId = `TX-${Math.floor(1000 + Math.random() * 9000)}`;

  const response: ContactDispatchResponse = {
    ok: true,
    receiptId,
    sender: name,
    purpose,
    receivedAt: new Date().toISOString(),
  };

  return jsonResponse(response, 201);
}
