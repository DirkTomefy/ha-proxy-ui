import { byId } from "../../core/dom.js";
import { escapeHtml } from "../../core/format.js";

const NO_DEFAULT_OPTION = `<option value="">— Aucun —</option>`;
const NO_BACKEND_OPTION = `<option value="">Aucun backend disponible</option>`;

const toOption = (backend) =>
    `<option value="${escapeHtml(backend.name)}">${escapeHtml(backend.name)}</option>`;

export function populateBackendSelects(sections) {
    const backends = sections.filter((s) => s.type === "backend");
    const options = backends.map(toOption).join("");
    byId("server-backend").innerHTML = backends.length ? options : NO_BACKEND_OPTION;
    byId("frontend-default-backend").innerHTML = NO_DEFAULT_OPTION + options;
}
