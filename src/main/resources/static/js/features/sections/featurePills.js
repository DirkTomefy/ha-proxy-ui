import { escapeHtml } from "../../core/format.js";

const PILL_THEMES = { health: "text-bg-info", sticky: "text-bg-warning" };

const pill = (kind, text) =>
    `<span class="badge rounded-pill ${PILL_THEMES[kind]}">${escapeHtml(text)}</span>`;

function healthPill(directives) {
    const httpchk = directives.find((d) => d.startsWith("option httpchk"));
    if (httpchk) {
        const detail = httpchk.slice("option httpchk".length).trim() || "HTTP";
        return pill("health", `Health check : ${detail}`);
    }
    if (directives.some((d) => d.trim() === "option tcp-check")) {
        return pill("health", "Health check : TCP");
    }
    return null;
}

function stickTablePill(directives, stickTable) {
    const expire = stickTable.match(/\bexpire\s+(\S+)/);
    const suffix = expire ? ` (${expire[1]})` : "";
    const stickOn = directives.find((d) => d.startsWith("stick on "));
    const header = stickOn ? stickOn.match(/^stick on req\.hdr\(([^)]+)\)/) : null;
    if (header) return pill("sticky", `Sticky : Header ${header[1]}${suffix}`);
    if (directives.some((d) => d.trim() === "mode tcp")) return pill("sticky", `Sticky : Stick table TCP${suffix}`);
    return pill("sticky", `Sticky : Stick table IP${suffix}`);
}

function stickyPill(directives) {
    const cookie = directives.find((d) => d.startsWith("cookie "));
    if (cookie) {
        return pill("sticky", `Sticky : Cookie ${cookie.split(/\s+/)[1] || "cookie"}`);
    }
    const stickTable = directives.find((d) => d.startsWith("stick-table "));
    if (stickTable) {
        return stickTablePill(directives, stickTable);
    }
    if (directives.some((d) => d.trim() === "balance source")) {
        return pill("sticky", "Sticky : Source IP Hash");
    }
    return null;
}

export function buildBackendFeaturePills(directives) {
    const pills = [healthPill(directives), stickyPill(directives)].filter(Boolean);
    return pills.length ? `<div class="d-flex flex-wrap gap-2 mb-3">${pills.join("")}</div>` : "";
}
