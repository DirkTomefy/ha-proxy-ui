import { byId, setHidden, setText } from "../../core/dom.js";
import { escapeHtml, formatBytes } from "../../core/format.js";
import { state } from "../../core/state.js";

const CHEVRON_SVG = `<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;

const statusOf = (row) => (row.status || "").toUpperCase();
const isFrontend = (row) => row.svname === "FRONTEND";
const isBackend = (row) => row.svname === "BACKEND";
const isServer = (row) => !isFrontend(row) && !isBackend(row);
const isMaintenance = (row) => statusOf(row).startsWith("MAINT");

function statusTheme(status) {
    if (status === "UP" || status === "OPEN") return "text-bg-success";
    if (status.startsWith("MAINT") || status.startsWith("DRAIN")) return "text-bg-warning";
    if (status === "DOWN" || status === "NOLB") return "text-bg-danger";
    return "text-bg-secondary";
}

export function statusBadge(status) {
    const s = (status || "").toUpperCase();
    return `<span class="badge ${statusTheme(s)}">${escapeHtml(s || "—")}</span>`;
}

export function setSocketStatus(ok, label) {
    const badge = byId("socket-status");
    badge.className = `badge me-auto ${ok ? "text-bg-success" : "text-bg-danger"}`;
    badge.textContent = label;
}

function updateKpis(rows) {
    const frontends = rows.filter(isFrontend);
    const servers = rows.filter(isServer);
    const serversUp = servers.filter((r) => statusOf(r) === "UP").length;
    const sessions = frontends.reduce((acc, r) => acc + (Number(r.scur) || 0), 0);

    setText("kpi-frontends", frontends.length);
    setText("kpi-backends", rows.filter(isBackend).length);
    setText("kpi-servers", servers.length ? `${serversUp} / ${servers.length}` : "0");
    setText("kpi-sessions", sessions);
}

function groupByProxy(rows) {
    const grouped = new Map();
    for (const row of rows) {
        const key = row.pxname || "inconnu";
        if (!grouped.has(key)) {
            grouped.set(key, { name: key, frontend: null, backend: null, servers: [] });
        }
        const group = grouped.get(key);
        if (isFrontend(row)) group.frontend = row;
        else if (isBackend(row)) group.backend = row;
        else group.servers.push(row);
    }
    return [...grouped.values()];
}

function renderServerRow(groupName, srv) {
    const maint = isMaintenance(srv);
    const tooltip = maint
        ? "Remettre le nœud en service à chaud (enable server)"
        : "Mettre le nœud en maintenance à chaud sans redémarrer (disable server)";
    return `
        <tr>
            <td class="font-monospace">${escapeHtml(srv.svname)}</td>
            <td>${statusBadge(srv.status)}</td>
            <td class="text-end">${escapeHtml(srv.scur || "0")}</td>
            <td class="text-end">${escapeHtml(srv.stot || "0")}</td>
            <td class="text-end">${formatBytes(srv.bin)} / ${formatBytes(srv.bout)}</td>
            <td class="text-end">
                <button class="btn btn-sm ${maint ? "btn-primary" : "btn-outline-secondary"}"
                        data-toggle-server="${escapeHtml(groupName)}/${escapeHtml(srv.svname)}"
                        data-action="${maint ? "enable" : "disable"}"
                        title="${tooltip}"
                        type="button">
                    ${maint ? "Activer" : "Désactiver"}
                </button>
            </td>
        </tr>
    `;
}

function renderServersTable(group, expanded) {
    return `
        <div class="proxy-group-body ${expanded ? "" : "d-none"}">
            <div class="table-responsive">
                <table class="table table-sm table-hover align-middle mb-0">
                    <thead>
                        <tr>
                            <th>Nœud</th>
                            <th>État</th>
                            <th class="text-end">Sessions</th>
                            <th class="text-end">Total</th>
                            <th class="text-end">Trafic (In / Out)</th>
                            <th class="text-end">Action</th>
                        </tr>
                    </thead>
                    <tbody>${group.servers.map((srv) => renderServerRow(group.name, srv)).join("")}</tbody>
                </table>
            </div>
        </div>
    `;
}

function renderGroupMetrics(group) {
    const primary = group.backend || group.frontend || group.servers[0];
    const upCount = group.servers.filter((s) => statusOf(s) === "UP").length;
    const nodes = group.servers.length
        ? `<span>Nœuds <strong>${upCount}/${group.servers.length}</strong></span>`
        : "";
    return `
        ${nodes}
        <span>Sessions <strong>${escapeHtml(primary?.scur || "0")}</strong></span>
        <span>Total <strong>${escapeHtml(primary?.stot || "0")}</strong></span>
        <span>Trafic <strong>${formatBytes(primary?.bin)} / ${formatBytes(primary?.bout)}</strong></span>
    `;
}

function renderGroup(group) {
    const hasServers = group.servers.length > 0;
    const expanded = hasServers && state.expandedGroups.has(group.name);
    const chevron = hasServers ? CHEVRON_SVG : `<span class="chevron-placeholder"></span>`;
    const toggleAttr = hasServers ? `data-toggle-group="${escapeHtml(group.name)}"` : "";
    return `
        <div class="proxy-group list-group-item p-0 ${expanded ? "expanded" : ""}">
            <button class="proxy-group-header btn w-100 d-flex justify-content-between align-items-center flex-wrap gap-2 px-3 py-3 rounded-0 text-start ${hasServers ? "" : "no-children"}"
                    ${toggleAttr}
                    type="button"
                    aria-expanded="${expanded}">
                <div class="d-flex align-items-center gap-2">
                    ${chevron}
                    <span class="fw-semibold">${escapeHtml(group.name)}</span>
                </div>
                <div class="d-flex flex-wrap gap-3 small text-body-secondary">${renderGroupMetrics(group)}</div>
            </button>
            ${hasServers ? renderServersTable(group, expanded) : ""}
        </div>
    `;
}

export function renderStats(rows) {
    updateKpis(rows);
    const empty = !rows.length;
    setHidden("stats-empty", !empty);
    setHidden("stats-groups", empty);
    byId("stats-groups").innerHTML = empty ? "" : groupByProxy(rows).map(renderGroup).join("");
}
