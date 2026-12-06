const DEFAULT_COOKIE = "SERVERID";
const DEFAULT_TABLE_SIZE = "100k";
const DEFAULT_TABLE_EXPIRE = "30m";
const DEFAULT_HEADER = "X-Session-ID";

function healthCheckDirectives(v) {
    if (v.healthMode === "http") {
        const directives = [`option httpchk ${v.healthMethod || "GET"} ${v.healthPath || "/"}`];
        if (v.healthExpect) directives.push(`http-check expect status ${v.healthExpect}`);
        return directives;
    }
    return v.healthMode === "tcp-check" ? ["option tcp-check"] : [];
}

function defaultServerDirectives(v) {
    if (v.healthMode !== "http" && v.healthMode !== "tcp-check") return [];
    const parts = [];
    if (v.healthInter) parts.push(`inter ${v.healthInter}`);
    if (v.healthFall) parts.push(`fall ${v.healthFall}`);
    if (v.healthRise) parts.push(`rise ${v.healthRise}`);
    return parts.length ? [`default-server ${parts.join(" ")}`] : [];
}

function stickTableDirectives(v) {
    const size = v.tableSize || DEFAULT_TABLE_SIZE;
    const expire = v.tableExpire || DEFAULT_TABLE_EXPIRE;
    if (v.tableKey === "header") {
        const header = v.headerName || DEFAULT_HEADER;
        return [`stick-table type string len 64 size ${size} expire ${expire}`, `stick on req.hdr(${header})`];
    }
    return [`stick-table type ip size ${size} expire ${expire}`, "stick on src"];
}

function stickyDirectives(v) {
    if (v.stickyMode === "cookie") {
        return [`cookie ${v.cookieName || DEFAULT_COOKIE} insert indirect nocache`];
    }
    if (v.stickyMode === "stick-table") {
        return stickTableDirectives(v);
    }
    if (v.stickyMode === "source" && v.sourceConsistent) {
        return ["hash-type consistent"];
    }
    return [];
}

function backendDirectives(v) {
    const balance = v.stickyMode === "source" ? "source" : v.balance;
    return [
        ...(balance ? [`balance ${balance}`] : []),
        ...healthCheckDirectives(v),
        ...defaultServerDirectives(v),
        ...stickyDirectives(v),
    ];
}

function frontendDirectives(v) {
    return [
        ...(v.bind ? [`bind ${v.bind}`] : []),
        ...(v.defaultBackend ? [`default_backend ${v.defaultBackend}`] : []),
    ];
}

export function buildDirectives(v) {
    return [
        ...(v.mode ? [`mode ${v.mode}`] : []),
        ...(v.type === "backend" ? backendDirectives(v) : frontendDirectives(v)),
        ...v.extra,
    ];
}
