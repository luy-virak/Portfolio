import { HealthCheckResponse } from '../../shared/types/api';
import { jsonResponse } from '../middleware/cors';

export function handleHealthRequest(): Response {
  const payload: HealthCheckResponse = {
    ok: true,
    service: 'viraks-world-edge-api',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  };

  return jsonResponse(payload, 200);
}
