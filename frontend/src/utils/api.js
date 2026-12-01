export const API_URL = import.meta.env.VITE_API_URL ?? `http://localhost:3000`;

export async function apiGet(path, { token, signal } = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        headers: token
            ? {
                  Authorization: `Bearer ${token}`,
              }
            : {},
        signal,
    });
    if (!response.ok) throw new Error(`Request to ${path} failed (${response.status})`);
    return response.json();
}

export async function apiFetch(path, { method = 'GET', token, body, signal } = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
            ...(body ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        mode: 'cors',
        signal,
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
}
