import { byId, setHidden, setText } from "../../core/dom.js";
import { escapeHtml, formatBytes, formatDuration } from "../../core/format.js";

export function renderRedisStatus(status) {
    const badge = byId("redis-status");
    badge.className = `badge ${status.connected ? "text-bg-success" : "text-bg-danger"}`;
    badge.textContent = status.connected ? "Connecté" : "Indisponible";
    const version = status.version ? ` · Redis ${status.version}` : "";
    setText("redis-endpoint", `${status.host}:${status.port}${version}`);
    setHidden("redis-error", status.connected);
    setText("redis-error", status.connected ? "" : `Redis injoignable : ${status.error}`);
}

function renderSessionRow(session) {
    const id = escapeHtml(session.id);
    return `
        <tr>
            <td class="font-monospace">${id}</td>
            <td class="text-end">${formatDuration(session.ttlSeconds)}</td>
            <td class="text-end">${formatBytes(session.sizeBytes)}</td>
            <td class="text-end">
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-secondary" data-view-redis="${id}" type="button">Voir</button>
                    <button class="btn btn-outline-danger" data-delete-redis="${id}" type="button">Supprimer</button>
                </div>
            </td>
        </tr>
    `;
}

export function renderRedisSessions(sessions) {
    const empty = !sessions.length;
    setHidden("redis-empty", !empty);
    setHidden("redis-table-wrap", empty);
    byId("redis-sessions").innerHTML = sessions.map(renderSessionRow).join("");
}

export function clearRedisSessions() {
    setHidden("redis-empty", true);
    setHidden("redis-table-wrap", true);
    byId("redis-sessions").innerHTML = "";
}

export function renderRedisDetail(detail) {
    setText("modal-redis-session-title", `Session ${detail.id}`);
    setText("redis-session-ttl", formatDuration(detail.ttlSeconds));
    setText("redis-session-data", detail.data);
}
