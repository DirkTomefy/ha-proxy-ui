import { apiFetch, apiSend, enc } from "../../core/api.js";
import { byId, onClick } from "../../core/dom.js";
import { state } from "../../core/state.js";
import { showToast } from "../../core/toast.js";
import { renderStats, setSocketStatus } from "./statsView.js";

const AUTO_REFRESH_MS = 5000;

export async function loadStats() {
    try {
        state.stats = await apiFetch("/stats");
        setSocketStatus(true, "Socket connecté");
        renderStats(state.stats);
    } catch {
        setSocketStatus(false, "Socket indisponible");
        renderStats([]);
    }
}

async function toggleServer(backend, server, action) {
    try {
        await apiSend(`/server/${enc(backend)}/${enc(server)}/${action}`, "POST");
        showToast(`Serveur ${server} ${action === "enable" ? "activé" : "désactivé"}.`, "success");
        await loadStats();
    } catch (err) {
        showToast(err.message, "error");
    }
}

function toggleGroup(groupName) {
    if (state.expandedGroups.has(groupName)) {
        state.expandedGroups.delete(groupName);
    } else {
        state.expandedGroups.add(groupName);
    }
    renderStats(state.stats);
}

function onStatsClick(e) {
    const serverBtn = e.target.closest("[data-toggle-server]");
    if (serverBtn) {
        const [backend, server] = serverBtn.dataset.toggleServer.split("/");
        toggleServer(backend, server, serverBtn.dataset.action);
        return;
    }
    const groupBtn = e.target.closest("[data-toggle-group]");
    if (groupBtn) {
        toggleGroup(groupBtn.dataset.toggleGroup);
    }
}

export function startAutoRefresh() {
    clearInterval(state.refreshTimer);
    if (byId("auto-refresh").checked) {
        state.refreshTimer = setInterval(loadStats, AUTO_REFRESH_MS);
    }
}

export function bindStats() {
    onClick("btn-refresh-stats", loadStats);
    byId("auto-refresh").addEventListener("change", startAutoRefresh);
    byId("stats-groups").addEventListener("click", onStatsClick);
}
