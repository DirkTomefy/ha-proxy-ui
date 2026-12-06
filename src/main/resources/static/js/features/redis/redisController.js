import { apiFetch, enc } from "../../core/api.js";
import { byId, onClick } from "../../core/dom.js";
import { openModal } from "../../core/modal.js";
import { showToast } from "../../core/toast.js";
import {
    clearRedisSessions,
    renderRedisDetail,
    renderRedisSessions,
    renderRedisStatus,
} from "./redisView.js";

const REDIS_BASE = "/api/redis";

const redisGet = (path) => apiFetch(path, {}, REDIS_BASE);

const redisDelete = (path) => apiFetch(path, { method: "DELETE" }, REDIS_BASE);

export async function loadRedis() {
    try {
        const status = await redisGet("/status");
        renderRedisStatus(status);
        if (status.connected) {
            renderRedisSessions(await redisGet("/sessions"));
        } else {
            clearRedisSessions();
        }
    } catch (err) {
        showToast(err.message, "error");
    }
}

async function viewSession(id) {
    try {
        renderRedisDetail(await redisGet(`/sessions/${enc(id)}`));
        openModal("modal-redis-session");
    } catch (err) {
        showToast(err.message, "error");
    }
}

async function deleteAndReload(path, message) {
    try {
        await redisDelete(path);
        showToast(message, "success");
        await loadRedis();
    } catch (err) {
        showToast(err.message, "error");
    }
}

async function deleteSession(id) {
    if (!confirm(`Supprimer la session ${id} ?`)) return;
    await deleteAndReload(`/sessions/${enc(id)}`, "Session supprimée.");
}

async function deleteAllSessions() {
    if (!confirm("Supprimer toutes les sessions Redis ?")) return;
    await deleteAndReload("/sessions", "Sessions supprimées.");
}

function onSessionsClick(e) {
    const view = e.target.closest("[data-view-redis]");
    if (view) {
        viewSession(view.dataset.viewRedis);
        return;
    }
    const del = e.target.closest("[data-delete-redis]");
    if (del) {
        deleteSession(del.dataset.deleteRedis);
    }
}

export function bindRedis() {
    onClick("btn-refresh-redis", loadRedis);
    onClick("btn-flush-redis", deleteAllSessions);
    byId("redis-sessions").addEventListener("click", onSessionsClick);
}
