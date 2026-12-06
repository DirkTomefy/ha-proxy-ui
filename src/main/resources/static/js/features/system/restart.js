import { apiSend } from "../../core/api.js";
import { byId, getValue, onClick, setHidden, setText, setValue } from "../../core/dom.js";
import { closeModal, openModal } from "../../core/modal.js";
import { showToast } from "../../core/toast.js";
import { loadSections } from "../sections/sectionsData.js";
import { loadStats } from "../stats/statsController.js";
import { loadPendingStatus, setPendingChanges } from "./pending.js";

const RESTART_SETTLE_MS = 400;

function openRestartModal() {
    setHidden("restart-details", true);
    setValue("sudo-password", "");
    openModal("modal-restart", "sudo-password");
}

function showRestartFailure(text) {
    setText("restart-details", text);
    setHidden("restart-details", false);
}

async function onRestartSuccess(res) {
    closeModal("modal-restart");
    setPendingChanges(false);
    showToast(res.message || "HAProxy redémarré.", "success");
    await new Promise((resolve) => setTimeout(resolve, RESTART_SETTLE_MS));
    await Promise.all([loadStats(), loadSections(), loadPendingStatus()]);
}

function setRestartBusy(busy) {
    const btn = byId("btn-confirm-restart");
    btn.disabled = busy;
    btn.textContent = busy ? "Redémarrage…" : "Valider et redémarrer";
}

async function submitRestart(e) {
    e.preventDefault();
    setRestartBusy(true);
    try {
        const res = await apiSend("/restart", "POST", { password: getValue("sudo-password") });
        if (res.success) {
            await onRestartSuccess(res);
        } else {
            showRestartFailure(res.details || res.message || "Échec du redémarrage.");
            showToast(res.message || "Échec du redémarrage.", "error");
        }
    } catch (err) {
        showRestartFailure(err.message);
        showToast(err.message, "error");
    } finally {
        setRestartBusy(false);
    }
}

export function bindRestart() {
    onClick("btn-open-restart", openRestartModal);
    onClick("btn-banner-restart", openRestartModal);
    byId("form-restart").addEventListener("submit", submitRestart);
}
