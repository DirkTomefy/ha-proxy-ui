import { byId, getTrimmed, getValue, setHidden, setValue } from "../../core/dom.js";

const BACKEND_TEXT_FIELDS = {
    healthMethod: "health-method",
    healthPath: "health-path",
    healthExpect: "health-expect",
    healthInter: "health-inter",
    healthFall: "health-fall",
    healthRise: "health-rise",
    cookieName: "sticky-cookie-name",
    headerName: "sticky-header-name",
    tableSize: "sticky-table-size",
    tableExpire: "sticky-table-expire",
};

const BACKEND_SELECT_FIELDS = {
    healthMode: "backend-health-mode",
    stickyMode: "backend-sticky-mode",
    tableKey: "sticky-table-key",
};

function applyFields(form, fieldIds) {
    for (const [key, id] of Object.entries(fieldIds)) {
        setValue(id, form[key]);
    }
}

export function knownBalances() {
    return [...byId("backend-balance").options].map((o) => o.value);
}

export function knownFrontendBackends() {
    return [...byId("frontend-default-backend").options].map((o) => o.value);
}

export function applyBackendForm(form) {
    setValue("section-mode", form.mode);
    if (form.balance) setValue("backend-balance", form.balance);
    applyFields(form, BACKEND_SELECT_FIELDS);
    applyFields(form, BACKEND_TEXT_FIELDS);
    byId("sticky-source-consistent").checked = form.sourceConsistent;
}

export function applyFrontendForm(form) {
    setValue("section-mode", form.mode);
    setValue("frontend-bind", form.bind);
    setValue("frontend-default-backend", form.defaultBackend);
}

export function readSectionValues() {
    return {
        type: getValue("section-type"),
        name: getTrimmed("section-name"),
        mode: getValue("section-mode"),
        balance: getValue("backend-balance"),
        healthMode: getValue("backend-health-mode"),
        healthMethod: getValue("health-method"),
        healthPath: getTrimmed("health-path"),
        healthExpect: getTrimmed("health-expect"),
        healthInter: getTrimmed("health-inter"),
        healthFall: getTrimmed("health-fall"),
        healthRise: getTrimmed("health-rise"),
        stickyMode: getValue("backend-sticky-mode"),
        cookieName: getTrimmed("sticky-cookie-name"),
        tableKey: getValue("sticky-table-key"),
        headerName: getTrimmed("sticky-header-name"),
        tableSize: getTrimmed("sticky-table-size"),
        tableExpire: getTrimmed("sticky-table-expire"),
        sourceConsistent: byId("sticky-source-consistent").checked,
        bind: getTrimmed("frontend-bind"),
        defaultBackend: getValue("frontend-default-backend"),
        extra: extraDirectives(),
    };
}

function extraDirectives() {
    return getValue("section-extra")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
}

const HEADER_HINT = "Tracking par en-tête HTTP (<code>stick-table type string</code> + <code>stick on req.hdr(...)</code>).";
const IP_HINT = "Persistance en mémoire basée sur l'adresse IP client (<code>stick on src</code>, compatible HTTP et TCP).";

function syncHealthFields() {
    const mode = getValue("backend-health-mode");
    setHidden("fields-health-http", mode !== "http");
    setHidden("fields-health-timing", mode === "tcp");
}

function syncStickyFields() {
    const mode = getValue("backend-sticky-mode");
    setHidden("fields-sticky-cookie", mode !== "cookie");
    setHidden("fields-sticky-table", mode !== "stick-table");
    setHidden("fields-sticky-source", mode !== "source");
    const tableKey = getValue("sticky-table-key");
    setHidden("fields-sticky-header", tableKey !== "header");
    byId("sticky-table-hint").innerHTML = tableKey === "header" ? HEADER_HINT : IP_HINT;
}

function syncBalanceLock() {
    const balance = byId("backend-balance");
    const locked = getValue("backend-sticky-mode") === "source";
    if (locked) balance.value = "source";
    balance.disabled = locked;
}

export function syncBackendOptionsUI() {
    syncHealthFields();
    syncStickyFields();
    syncBalanceLock();
}

export function setSectionModalType(type) {
    setValue("section-type", type);
    document.querySelectorAll(".segmented-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.sectionType === type);
    });
    setHidden("fields-backend", type !== "backend");
    setHidden("fields-frontend", type !== "frontend");
    byId("section-name").placeholder = type === "backend" ? "ex: web_back" : "ex: web_front";
}
