import { apiFetch } from "../../core/api.js";
import { state } from "../../core/state.js";
import { showToast } from "../../core/toast.js";
import { populateBackendSelects } from "./backendSelects.js";
import { renderSections } from "./sectionsView.js";

export async function loadSections() {
    try {
        state.sections = await apiFetch("/config/sections");
        renderSections(state.sections);
        populateBackendSelects(state.sections);
    } catch (err) {
        showToast(err.message, "error");
    }
}
