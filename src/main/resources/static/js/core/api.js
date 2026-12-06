const API = "/api/haproxy";

function parseBody(text) {
    if (!text) return {};
    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}

export async function apiFetch(path, options = {}, base = API) {
    const res = await fetch(`${base}${path}`, {
        cache: "no-store",
        headers: { "Content-Type": "application/json", ...(options.headers || {}) },
        ...options,
    });
    const data = parseBody(await res.text());
    if (!res.ok) {
        throw new Error(data.error || data.message || `Erreur HTTP ${res.status}`);
    }
    return data;
}

export const apiSend = (path, method, body, base = API) =>
    apiFetch(path, { method, body: body === undefined ? undefined : JSON.stringify(body) }, base);

export const enc = encodeURIComponent;
