import crypto from 'node:crypto';

const JOY_BASE_URL = process.env.JOY_BASE_URL || 'https://joy.services/api/partner/v1';
const JOY_KEY_ID = process.env.JOY_KEY_ID || '';
const JOY_KEY_SECRET = process.env.JOY_KEY_SECRET || '';

async function callJoyApi(method: string, subPath: string, bodyObj?: Record<string, unknown>) {
  if (!JOY_KEY_ID || !JOY_KEY_SECRET) {
    return { status: 503, data: { ok: false, error: 'JOY_KEY_ID / JOY_KEY_SECRET not configured in environment' } };
  }
  const fullPath = `/api/partner/v1${subPath}`;
  const rawBody = bodyObj ? JSON.stringify(bodyObj) : '';
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = crypto.randomBytes(16).toString('hex');
  const bodyHash = crypto.createHash('sha256').update(rawBody).digest('hex');

  const canonicalPayload = [
    timestamp,
    nonce,
    method.toUpperCase(),
    fullPath,
    bodyHash,
  ].join('\n');

  const signature = crypto
    .createHmac('sha256', JOY_KEY_SECRET)
    .update(canonicalPayload)
    .digest('hex');

  const baseHost = JOY_BASE_URL.replace(/\/api\/partner\/v1\/?$/, '');
  const response = await fetch(`${baseHost}${fullPath}`, {
    method: method.toUpperCase(),
    headers: {
      'Content-Type': 'application/json',
      'X-Joy-Key': JOY_KEY_ID,
      'X-Joy-Timestamp': timestamp,
      'X-Joy-Nonce': nonce,
      'X-Joy-Signature': signature,
    },
    ...(bodyObj ? { body: rawBody } : {}),
  });

  const text = await response.text();
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    json = { ok: false, raw: text };
  }
  return { status: response.status, data: json };
}

export default async function handler(req: any, res: any) {
  const action = (req.query?.action || req.body?.action || 'account') as string;

  try {
    if (action === 'account') {
      const r = await callJoyApi('GET', '/account');
      return res.status(r.status).json(r.data);
    }

    if (action === 'catalog') {
      const r = await callJoyApi('GET', '/catalog');
      return res.status(r.status).json(r.data);
    }

    if (action === 'servers') {
      const r = await callJoyApi('GET', '/servers');
      return res.status(r.status).json(r.data);
    }

    if (action === 'server_detail') {
      const serverId = req.query?.serverId || req.body?.serverId;
      if (!serverId) return res.status(400).json({ ok: false, error: 'Missing serverId' });
      const r = await callJoyApi('GET', `/servers/${serverId}`);
      return res.status(r.status).json(r.data);
    }

    if (action === 'job') {
      const jobId = req.query?.jobId || req.body?.jobId;
      if (!jobId) return res.status(400).json({ ok: false, error: 'Missing jobId' });
      const r = await callJoyApi('GET', `/jobs/${jobId}`);
      return res.status(r.status).json(r.data);
    }

    if (action === 'create_server') {
      const payload = req.body?.payload || {};
      const customerRef = payload.customer_ref || 'mhrj_default_customer';

      // Step 1: Ensure customer exists in Joy Partner API
      await callJoyApi('POST', '/customers', {
        customer_ref: customerRef,
        name: payload.customer_name || 'MAHARAJA Customer',
        email: payload.customer_email || 'customer@maharajavps.in',
      });

      // Step 2: Deploy server for that customer_ref
      const serverBody = {
        customer_ref: customerRef,
        location: payload.location || 'mumbai',
        plan: payload.plan || 'small',
        os: payload.os || 'ubuntu-24',
        cycle: payload.cycle || 'monthly',
        hostname: payload.hostname || `srv-${Date.now()}`,
      };
      const r = await callJoyApi('POST', '/servers', serverBody);
      return res.status(r.status).json(r.data);
    }

    if (action === 'power') {
      const { serverId, powerAction } = req.body || {};
      if (!serverId || !powerAction) {
        return res.status(400).json({ ok: false, error: 'Missing serverId or powerAction' });
      }
      const r = await callJoyApi('POST', `/servers/${serverId}/power`, { action: powerAction });
      return res.status(r.status).json(r.data);
    }

    if (action === 'reinstall') {
      const { serverId, os } = req.body || {};
      if (!serverId || !os) {
        return res.status(400).json({ ok: false, error: 'Missing serverId or os' });
      }
      const r = await callJoyApi('POST', `/servers/${serverId}/reinstall`, { os });
      return res.status(r.status).json(r.data);
    }

    if (action === 'reset_password') {
      const { serverId } = req.body || {};
      if (!serverId) {
        return res.status(400).json({ ok: false, error: 'Missing serverId' });
      }
      const r = await callJoyApi('POST', `/servers/${serverId}/password`, {});
      return res.status(r.status).json(r.data);
    }

    return res.status(400).json({ ok: false, error: `Unknown Joy action: ${action}` });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Joy Partner API proxy error',
    });
  }
}
