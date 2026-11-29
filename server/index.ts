import { handleCorsPreflight, jsonResponse } from './middleware/cors';
import { handleContactRequest } from './routes/contact';
import { handleHealthRequest } from './routes/health';

export interface Env {
  ASSETS?: {
    fetch(request: Request): Promise<Response>;
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'OPTIONS') {
        return handleCorsPreflight();
      }

      if (url.pathname === '/api/health' && request.method === 'GET') {
        return handleHealthRequest();
      }

      if (url.pathname === '/api/contact' && request.method === 'POST') {
        return handleContactRequest(request);
      }

      return jsonResponse({ ok: false, error: 'API endpoint not found.' }, 404);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  },
};
