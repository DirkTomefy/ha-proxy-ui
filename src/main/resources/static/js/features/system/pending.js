import { apiFetch } from "../../core/api.js";
import { setHidden } from "../../core/dom.js";
import { state } from "../../core/state.js";

export function setPendingChanges(pending) {
    state.pendingChanges = pending;
    setHidden("pending-banner", !pending);
}

export async function loadPendingStatus() {
    try {
        const data = await apiFetch("/status");
        setPendingChanges(Boolean(data.pendingChanges));
    } catch {
        return;
    }
}
