import { byId, setHidden } from "../../core/dom.js";
import { escapeHtml } from "../../core/format.js";
import { buildBackendFeaturePills } from "./featurePills.js";

const BADGE_THEMES = { frontend: "text-bg-primary", backend: "text-bg-success" };
const DEFAULT_BADGE_THEME = "text-bg-secondary";

const isEditable = (section) => section.type === "frontend" || section.type === "backend";

function renderDirectives(directives) {
    if (!directives.length) {
        return `<small class="text-body-secondary">Aucune directive</small>`;
    }
    const chips = directives
        .map((d) => `<span class="badge text-bg-light border font-monospace fw-normal text-wrap text-start">${escapeHtml(d)}</span>`)
        .join("");
    return `<div class="d-flex flex-wrap gap-2">${chips}</div>`;
}

function renderServerItem(backendName, srv) {
    const key = `${escapeHtml(backendName)}/${escapeHtml(srv.name)}`;
    return `
        <li class="list-group-item d-flex justify-content-between align-items-center gap-2">
            <div>
                <span class="fw-semibold">${escapeHtml(srv.name)}</span>
                <span class="font-monospace text-body-secondary">${escapeHtml(srv.address)}</span>
                ${srv.options ? `<span class="badge text-bg-light border fw-normal">${escapeHtml(srv.options)}</span>` : ""}
            </div>
            <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-secondary" data-edit-server="${key}" type="button">Modifier</button>
                <button class="btn btn-outline-danger" data-remove-server="${key}"
                        type="button" title="Supprimer ce nœud">Supprimer</button>
            </div>
        </li>
    `;
}

function renderServerList(section) {
    const items = section.servers.length
        ? section.servers.map((srv) => renderServerItem(section.name, srv)).join("")
        : `<li class="list-group-item text-body-secondary">Aucun nœud configuré dans ce backend.</li>`;
    return `
        <div class="d-flex justify-content-between align-items-center mt-3 mb-2">
            <span class="fw-semibold">Nœuds (${section.servers.length})</span>
            <button class="btn btn-outline-primary btn-sm" data-add-node-to="${escapeHtml(section.name)}" type="button">+ Nœud</button>
        </div>
        <ul class="list-group">${items}</ul>
    `;
}

function renderSectionToolbar(section) {
    const key = `${escapeHtml(section.type)}/${escapeHtml(section.name)}`;
    return `
        <div class="btn-group btn-group-sm">
            <button class="btn btn-outline-secondary" data-edit-section="${key}" type="button">Modifier</button>
            <button class="btn btn-outline-danger" data-remove-section="${key}" type="button">Supprimer</button>
        </div>
    `;
}

function renderSectionCard(section) {
    const isBackend = section.type === "backend";
    return `
        <div class="col-12 col-xl-6">
            <div class="card h-100">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center gap-2">
                        <span class="badge ${BADGE_THEMES[section.type] || DEFAULT_BADGE_THEME}">${escapeHtml(section.type)}</span>
                        <span class="fw-semibold">${escapeHtml(section.name)}</span>
                    </div>
                    ${isEditable(section) ? renderSectionToolbar(section) : ""}
                </div>
                <div class="card-body">
                    ${isBackend ? buildBackendFeaturePills(section.directives) : ""}
                    ${renderDirectives(section.directives)}
                    ${isBackend ? renderServerList(section) : ""}
                </div>
            </div>
        </div>
    `;
}

export function renderSections(sections) {
    setHidden("sections-empty", sections.length > 0);
    byId("sections-grid").innerHTML = sections.map(renderSectionCard).join("");
}
