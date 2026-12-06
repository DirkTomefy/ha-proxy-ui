import { apiSend } from "../../core/api.js";
import { byId, getTrimmed, getValue, onClick, setText, setValue } from "../../core/dom.js";
import { closeModal, openModal } from "../../core/modal.js";
import { state } from "../../core/state.js";
import { showToast } from "../../core/toast.js";
import { populateBackendSelects } from "../sections/backendSelects.js";
import { loadSections } from "../sections/sectionsData.js";
import { setPendingChanges } from "../system/pending.js";

const DEFAULT_PORT = "80";
const DEFAULT_OPTIONS = "check";

function splitAddress(addrPort) {
    const lastColon = addrPort.lastIndexOf(":");
    if (lastColon > 0) {
        return { address: addrPort.slice(0, lastColon), port: addrPort.slice(lastColon + 1) };
    }
    return { address: addrPort, port: DEFAULT_PORT };
}

function fillFromServer(server) {
    const { address, port } = splitAddress(server.address || "");
    setValue("server-name", server.name);
    setValue("server-address", address);
    setValue("server-port", port);
    setValue("server-options", server.options || DEFAULT_OPTIONS);
}

function applyModalLabels(server) {
    setText("modal-server-title", server ? `Modifier le nœud '${server.name}'` : "Ajouter un nœud");
    setText("btn-submit-server", server ? "Enregistrer" : "Ajouter le nœud");
}

export function openServerModal(preselectedBackend = null, server = null) {
    if (!state.sections.some((s) => s.type === "backend")) {
        showToast("Créez d'abord un backend avant d'ajouter un nœud.", "error");
        return;
    }
    state.editingServer = server ? { backend: preselectedBackend, name: server.name } : null;
    byId("form-server").reset();
    populateBackendSelects(state.sections);
    byId("server-backend").disabled = Boolean(server);
    applyModalLabels(server);
    if (preselectedBackend) setValue("server-backend", preselectedBackend);
    if (server) {
        fillFromServer(server);
    } else {
        setValue("server-port", DEFAULT_PORT);
        setValue("server-options", DEFAULT_OPTIONS);
    }
    openModal("modal-server", "server-name");
}

function readServerPayload() {
    return {
        backend: getValue("server-backend"),
        name: getTrimmed("server-name"),
        address: getTrimmed("server-address"),
        port: Number(getValue("server-port")),
        options: getTrimmed("server-options") || DEFAULT_OPTIONS,
    };
}

async function saveServer(payload) {
    if (state.editingServer) {
        const { backend, name } = state.editingServer;
        const { name: newName, address, port, options } = payload;
        await apiSend(`/config/server/${encodeURIComponent(backend)}/${encodeURIComponent(name)}`, "PUT",
            { name: newName, address, port, options });
        showToast(`Nœud '${payload.name}' mis à jour.`, "success");
        return;
    }
    await apiSend("/config/server", "POST", payload);
    showToast(`Nœud '${payload.name}' ajouté à '${payload.backend}'.`, "success");
}

async function submitServer(e) {
    e.preventDefault();
    try {
        await saveServer(readServerPayload());
        closeModal("modal-server");
        setPendingChanges(true);
        await loadSections();
    } catch (err) {
        showToast(err.message, "error");
    }
}

export function bindServerForm() {
    onClick("btn-open-server", () => openServerModal());
    byId("form-server").addEventListener("submit", submitServer);
}
