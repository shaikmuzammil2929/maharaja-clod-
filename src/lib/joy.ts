export interface JoyAccountInfo {
  ok: boolean;
  wallet_usd?: number;
  status?: string;
  fee_pct?: number;
  error?: string;
}

export interface JoyCatalogResponse {
  ok: boolean;
  locations?: { id: number; code: string; name: string; country: string; flag: string; active: boolean; ip_stock: number }[];
  plans?: { code: string; name: string; family: string; cores: number; ram_mb: number; disk_gb: number; bandwidth_tb: number; price_usd_month: number }[];
  os?: { code: string; name: string; family: string; platform: string }[];
  error?: string;
}

export async function fetchJoyAccount(): Promise<JoyAccountInfo> {
  try {
    const res = await fetch('/api/joy?action=account');
    return await res.json();
  } catch {
    return { ok: false, error: 'Unable to reach /api/joy' };
  }
}

export async function fetchJoyCatalog(): Promise<JoyCatalogResponse> {
  try {
    const res = await fetch('/api/joy?action=catalog');
    return await res.json();
  } catch {
    return { ok: false, error: 'Unable to reach /api/joy' };
  }
}

export async function createJoyServer(payload: {
  location: string;
  plan: string;
  os: string;
  cycle?: string;
  hostname: string;
}): Promise<{ ok: boolean; server?: { id?: string; ip?: string; password?: string }; error?: string }> {
  try {
    const res = await fetch('/api/joy?action=create_server', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_server', payload }),
    });
    return await res.json();
  } catch {
    return { ok: false, error: 'Unable to reach /api/joy' };
  }
}

export async function sendJoyPowerAction(
  serverId: string,
  powerAction: 'start' | 'stop' | 'reboot'
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/joy?action=power', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'power', serverId, powerAction }),
    });
    return await res.json();
  } catch {
    return { ok: false, error: 'Unable to reach /api/joy' };
  }
}
