import { apiSend, enc } from "../../core/api.js";
import { byId } from "../../core/dom.js";
import { state } from "../../core/state.js";
import { showToast } from "../../core/toast.js";
import { openServerModal } from "../servers/serverForm.js";
import { setPendingChanges } from "../system/pending.js";
import { openSectionModal } from "./sectionForm.js";
import { loadSections } from "./sectionsData.js";

async function deleteAndReload(path, successMessage) {
    try {
        await apiSend(path, "DELETE");
        setPendingChanges(true);
        showToast(successMessage, "success");
        await loadSections();
    } catch (err) {
        showToast(err.message, "error");
    }
}

function addNode(backend) {
    openServerModal(backend);
}

function editServer(key) {
    const [backendName, serverName] = key.split("/");
    const section = state.sections.find((s) => s.type === "backend" && s.name === backendName);
    const server = section?.servers.find((s) => s.name === serverName);
    if (server) openServerModal(backendName, server);
}

async function removeServer(key) {
    const [backend, server] = key.split("/");
    if (!confirm(`Supprimer le nœud '${server}' du backend '${backend}' ?`)) return;
    await deleteAndReload(`/config/server/${enc(backend)}/${enc(server)}`, `Nœud '${server}' supprimé.`);
}

function editSection(key) {
    const [type, name] = key.split("/");
    const section = state.sections.find((s) => s.type === type && s.name === name);
    if (section) openSectionModal(type, section);
}

async function removeSection(key) {
    const [type, name] = key.split("/");
    if (!confirm(`Supprimer la section ${type} '${name}' ?`)) return;
    await deleteAndReload(`/config/section/${enc(type)}/${enc(name)}`, `Section ${type} '${name}' supprimée.`);
}

const GRID_ACTIONS = [
    { selector: "[data-add-node-to]", key: "addNodeTo", run: addNode },
    { selector: "[data-edit-server]", key: "editServer", run: editServer },
    { selector: "[data-remove-server]", key: "removeServer", run: removeServer },
    { selector: "[data-edit-section]", key: "editSection", run: editSection },
    { selector: "[data-remove-section]", key: "removeSection", run: removeSection },
];

function onGridClick(e) {
    for (const action of GRID_ACTIONS) {
        const target = e.target.closest(action.selector);
        if (target) {
            action.run(target.dataset[action.key]);
            return;
        }
    }
}

export function bindSectionsGrid() {
    byId("sections-grid").addEventListener("click", onGridClick);
}
