export const API_URL = import.meta.env.VITE_API_URL ?? `http://localhost:3000`;

// export async function apiGet(path, { token, signal } = {}) {
//     const response = await fetch(`${API_URL}${path}`, {
//         headers: token
//             ? {
//                   Authorization: `Bearer ${token}`,
//               }
//             : {},
//         signal,
//     });
//     if (!response.ok) throw new Error(`Request to ${path} failed (${response.status})`);
//     return response.json();
// }

export async function apiFetch(path, { method = 'GET', token, body, signal } = {}) {
    const isFormData = body instanceof FormData;
    try {
        const response = await fetch(`${API_URL}${path}`, {
            method,
            headers: {
                ...(body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: body ? JSON.stringify(body) : undefined,
            signal,
        });
        const data = await response.json().catch(() => ({}));
        return { ok: response.ok, status: response.status, data };
    } catch (error) {
        if (error.name === 'AbortError') throw error;
        console.error(`Request to ${path} failed:`, error);
        return { ok: false, status: 0, data: { message: 'Could not reach the server. Please try again.' } };
    }
}

export async function apiGet(path, options) {
    const { ok, status, data } = await apiFetch(path, options);
    if (!ok) throw new Error(`Request to ${path} failed (${status})`);
    return data;
}
