import { onRequestPost as agentPost } from './functions/api/agent.js';
import { onRequestGet as availabilityGet } from './functions/api/availability.js';
import { onRequestPost as bookPost } from './functions/api/book.js';
import { onRequestGet as bookingsGet } from './functions/api/bookings.js';
import { onRequestPost as cancelPost } from './functions/api/cancel.js';
import { onRequestPost as reschedulePost } from './functions/api/reschedule.js';
import { onRequestPost as ttsPost } from './functions/api/tts.js';
import { onRequestGet as healthGet } from './functions/api/health.js';

const ROUTES = {
  '/api/agent': { POST: agentPost },
  '/api/availability': { GET: availabilityGet },
  '/api/book': { POST: bookPost },
  '/api/bookings': { GET: bookingsGet },
  '/api/cancel': { POST: cancelPost },
  '/api/reschedule': { POST: reschedulePost },
  '/api/tts': { POST: ttsPost },
  '/api/health': { GET: healthGet },
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const route = ROUTES[url.pathname.replace(/\/+$/, '')];
    if (route) {
      const handler = route[request.method] || (request.method === 'HEAD' && route.GET);
      if (!handler) {
        return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return handler({ request, env, waitUntil: ctx.waitUntil.bind(ctx) });
    }
    if (url.pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ ok: false, error: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
