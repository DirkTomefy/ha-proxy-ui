import { apiSend, enc } from "../../core/api.js";
import { byId, onClick, setText, setValue } from "../../core/dom.js";
import { closeModal, openModal } from "../../core/modal.js";
import { state } from "../../core/state.js";
import { showToast } from "../../core/toast.js";
import { loadRawConfig } from "../config/rawConfig.js";
import { setPendingChanges } from "../system/pending.js";
import { populateBackendSelects } from "./backendSelects.js";
import { buildDirectives } from "./directivesBuilder.js";
import {
    defaultBackendForm,
    parseBackendDirectives,
    parseFrontendDirectives,
} from "./directivesParser.js";
import {
    applyBackendForm,
    applyFrontendForm,
    knownBalances,
    knownFrontendBackends,
    readSectionValues,
    setSectionModalType,
    syncBackendOptionsUI,
} from "./sectionFormFields.js";
import { loadSections } from "./sectionsData.js";

function applyModalLabels(section) {
    setText("modal-section-title", section ? `Modifier ${section.type} '${section.name}'` : "Nouvelle section");
    setText("btn-submit-section", section ? "Enregistrer" : "Créer la section");
    document.querySelectorAll(".segmented-btn").forEach((btn) => {
        btn.disabled = Boolean(section);
    });
}

function fillFromSection(section) {
    setValue("section-name", section.name);
    const form = section.type === "backend"
        ? parseBackendDirectives(section.directives, knownBalances())
        : parseFrontendDirectives(section.directives, knownFrontendBackends());
    if (section.type === "backend") {
        applyBackendForm(form);
    } else {
        applyFrontendForm(form);
    }
    setValue("section-extra", form.extra.join("\n"));
}

export function openSectionModal(defaultType = "backend", section = null) {
    state.editingSection = section ? { type: section.type, name: section.name } : null;
    byId("form-section").reset();
    setSectionModalType(section ? section.type : defaultType);
    populateBackendSelects(state.sections);
    applyBackendForm(defaultBackendForm());
    applyModalLabels(section);
    if (section) fillFromSection(section);
    syncBackendOptionsUI();
    openModal("modal-section", "section-name");
}

async function saveSection(values, directives) {
    if (state.editingSection) {
        const { type, name } = state.editingSection;
        await apiSend(`/config/section/${enc(type)}/${enc(name)}`, "PUT", { name: values.name, directives });
        showToast(`Section ${values.type} '${values.name}' mise à jour.`, "success");
        return;
    }
    await apiSend("/config/section", "POST", { type: values.type, name: values.name, directives });
    showToast(`Section ${values.type} '${values.name}' créée.`, "success");
}

async function submitSection(e) {
    e.preventDefault();
    const values = readSectionValues();
    try {
        await saveSection(values, buildDirectives(values));
        closeModal("modal-section");
        setPendingChanges(true);
        await Promise.all([loadSections(), loadRawConfig()]);
    } catch (err) {
        showToast(err.message, "error");
    }
}

function onSegmentedClick(btn) {
    if (state.editingSection) return;
    setSectionModalType(btn.dataset.sectionType);
    syncBackendOptionsUI();
}

export function bindSectionForm() {
    onClick("btn-open-section", () => openSectionModal("backend"));
    onClick("btn-empty-section", () => openSectionModal("backend"));
    byId("form-section").addEventListener("submit", submitSection);
    ["backend-health-mode", "backend-sticky-mode", "sticky-table-key"].forEach((id) => {
        byId(id).addEventListener("change", syncBackendOptionsUI);
    });
    document.querySelectorAll(".segmented-btn").forEach((btn) => {
        btn.addEventListener("click", () => onSegmentedClick(btn));
    });
}
