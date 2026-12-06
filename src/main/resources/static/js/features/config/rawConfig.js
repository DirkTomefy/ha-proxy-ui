import { apiFetch, apiSend } from "../../core/api.js";
import { byId, getValue, onClick, setHidden, setText, setValue } from "../../core/dom.js";
import { state } from "../../core/state.js";
import { showToast } from "../../core/toast.js";
import { loadSections } from "../sections/sectionsData.js";
import { setPendingChanges } from "../system/pending.js";

const TAB_INDENT = "    ";
const VIEW_SUBTITLE = "Lecture directe du fichier de configuration";
const EDIT_SUBTITLE = "Mode édition — une sauvegarde .bak sera créée automatiquement à l'enregistrement";

export async function loadRawConfig() {
    try {
        const data = await apiFetch("/config");
        state.rawConfig = data.content || "";
        setText("raw-config", state.rawConfig);
    } catch (err) {
        setText("raw-config", `Impossible de lire haproxy.cfg : ${err.message}`);
    }
}

function setRawEditMode(editing) {
    setHidden("raw-config", editing);
    setHidden("raw-config-editor", !editing);
    setHidden("raw-toolbar-view", editing);
    setHidden("raw-toolbar-edit", !editing);
    setText("raw-config-subtitle", editing ? EDIT_SUBTITLE : VIEW_SUBTITLE);
}

async function copyConfig() {
    try {
        await navigator.clipboard.writeText(state.rawConfig);
        showToast("Configuration copiée.", "success");
    } catch {
        showToast("Impossible de copier dans le presse-papiers.", "error");
    }
}

function startEditing() {
    setValue("raw-config-editor", state.rawConfig);
    setRawEditMode(true);
    byId("raw-config-editor").focus();
}

function setSaveBusy(busy) {
    const btn = byId("btn-save-config");
    btn.disabled = busy;
    btn.textContent = busy ? "Enregistrement…" : "Enregistrer";
}

async function saveConfig() {
    const content = getValue("raw-config-editor");
    setSaveBusy(true);
    try {
        await apiSend("/config", "PUT", { content });
        state.rawConfig = content;
        setText("raw-config", content);
        setRawEditMode(false);
        setPendingChanges(true);
        showToast("Configuration enregistrée dans haproxy.cfg.", "success");
        await loadSections();
    } catch (err) {
        showToast(err.message, "error");
    } finally {
        setSaveBusy(false);
    }
}

function insertIndentOnTab(e) {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const editor = e.target;
    const { selectionStart: start, selectionEnd: end } = editor;
    editor.value = editor.value.slice(0, start) + TAB_INDENT + editor.value.slice(end);
    editor.selectionStart = editor.selectionEnd = start + TAB_INDENT.length;
}

export function bindRawConfig() {
    onClick("btn-refresh-config", loadRawConfig);
    onClick("btn-copy-config", copyConfig);
    onClick("btn-edit-config", startEditing);
    onClick("btn-cancel-config", () => setRawEditMode(false));
    onClick("btn-save-config", saveConfig);
    byId("raw-config-editor").addEventListener("keydown", insertIndentOnTab);
}
