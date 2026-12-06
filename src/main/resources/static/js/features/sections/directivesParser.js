export function defaultBackendForm() {
    return {
        mode: "",
        balance: null,
        healthMode: "tcp",
        healthMethod: "GET",
        healthPath: "/health",
        healthExpect: "",
        healthInter: "",
        healthFall: "",
        healthRise: "",
        stickyMode: "none",
        cookieName: "SERVERID",
        tableKey: "src",
        headerName: "X-Session-ID",
        tableSize: "100k",
        tableExpire: "30m",
        sourceConsistent: true,
        extra: [],
    };
}

export function defaultFrontendForm() {
    return { mode: "", bind: "", defaultBackend: "", extra: [] };
}

const HTTP_CHECK_METHODS = ["GET", "HEAD", "OPTIONS"];

const isModeLine = (line) => line === "mode http" || line === "mode tcp";
const afterPrefix = (line, prefix) => line.slice(prefix.length).trim();
const capture = (line, regex) => line.match(regex)?.[1];

function parseHttpCheck(line, ctx) {
    ctx.form.healthMode = "http";
    const rest = afterPrefix(line, "option httpchk");
    if (!rest) return;
    const parts = rest.split(/\s+/);
    if (HTTP_CHECK_METHODS.includes(parts[0].toUpperCase()) && parts.length >= 2) {
        ctx.form.healthMethod = parts[0].toUpperCase();
        ctx.form.healthPath = parts[1];
    } else {
        ctx.form.healthPath = parts[0];
    }
}

function parseDefaultServer(line, ctx) {
    const inter = capture(line, /\binter\s+(\S+)/);
    const fall = capture(line, /\bfall\s+(\d+)/);
    const rise = capture(line, /\brise\s+(\d+)/);
    if (!inter && !fall && !rise) return false;
    if (inter) ctx.form.healthInter = inter;
    if (fall) ctx.form.healthFall = fall;
    if (rise) ctx.form.healthRise = rise;
    return true;
}

function parseBalance(line, ctx) {
    if (ctx.balanceFound) return false;
    const algo = afterPrefix(line, "balance ");
    if (!ctx.knownBalances.includes(algo)) return false;
    ctx.form.balance = algo;
    ctx.balanceFound = true;
    if (algo === "source" && ctx.form.stickyMode === "none") ctx.form.stickyMode = "source";
    return true;
}

function parseStickOnHeader(line, ctx) {
    const header = capture(line, /^stick on req\.hdr\(([^)]+)\)/);
    if (!header) return false;
    ctx.form.tableKey = "header";
    ctx.form.headerName = header;
    return true;
}

function parseStickTable(line, ctx) {
    ctx.form.stickyMode = "stick-table";
    const size = capture(line, /\bsize\s+(\S+)/);
    const expire = capture(line, /\bexpire\s+(\S+)/);
    if (size) ctx.form.tableSize = size;
    if (expire) ctx.form.tableExpire = expire;
}

function parseCookie(line, ctx) {
    ctx.form.stickyMode = "cookie";
    const name = line.split(/\s+/)[1];
    if (name) ctx.form.cookieName = name;
}

const BACKEND_RULES = [
    { test: isModeLine, apply: (line, ctx) => { ctx.form.mode = line.split(/\s+/)[1]; return true; } },
    { test: (line) => line.startsWith("balance "), apply: parseBalance },
    { test: (line) => line.startsWith("option httpchk"), apply: (line, ctx) => { parseHttpCheck(line, ctx); return true; } },
    { test: (line) => line === "option tcp-check", apply: (line, ctx) => { ctx.form.healthMode = "tcp-check"; return true; } },
    { test: (line) => line.startsWith("http-check expect status "), apply: (line, ctx) => { ctx.form.healthExpect = afterPrefix(line, "http-check expect status "); return true; } },
    { test: (line) => line.startsWith("default-server "), apply: parseDefaultServer },
    { test: (line) => line.startsWith("cookie "), apply: (line, ctx) => { parseCookie(line, ctx); return true; } },
    { test: (line) => line.startsWith("stick-table "), apply: (line, ctx) => { parseStickTable(line, ctx); return true; } },
    { test: (line) => line === "stick on src", apply: () => true },
    { test: (line) => line.startsWith("stick on req.hdr("), apply: parseStickOnHeader },
    { test: (line) => line === "hash-type consistent", apply: (line, ctx) => { ctx.hashConsistent = true; return true; } },
];

function consumeBackendLine(line, ctx) {
    const rule = BACKEND_RULES.find((r) => r.test(line));
    return rule ? rule.apply(line, ctx) : false;
}

export function parseBackendDirectives(directives, knownBalances) {
    const ctx = { form: defaultBackendForm(), knownBalances, balanceFound: false, hashConsistent: false };
    for (const directive of directives) {
        if (!consumeBackendLine(directive.trim(), ctx)) ctx.form.extra.push(directive);
    }
    if (ctx.form.stickyMode === "source") {
        ctx.form.sourceConsistent = ctx.hashConsistent;
    } else if (ctx.hashConsistent) {
        ctx.form.extra.push("hash-type consistent");
    }
    return ctx.form;
}

function consumeFrontendLine(line, ctx) {
    if (isModeLine(line)) {
        ctx.form.mode = line.split(/\s+/)[1];
        return true;
    }
    if (!ctx.bindFound && line.startsWith("bind ")) {
        ctx.form.bind = afterPrefix(line, "bind ");
        ctx.bindFound = true;
        return true;
    }
    const target = line.startsWith("default_backend ") ? afterPrefix(line, "default_backend ") : null;
    if (!ctx.backendFound && target && ctx.knownBackends.includes(target)) {
        ctx.form.defaultBackend = target;
        ctx.backendFound = true;
        return true;
    }
    return false;
}

export function parseFrontendDirectives(directives, knownBackends) {
    const ctx = { form: defaultFrontendForm(), knownBackends, bindFound: false, backendFound: false };
    for (const directive of directives) {
        if (!consumeFrontendLine(directive.trim(), ctx)) ctx.form.extra.push(directive);
    }
    return ctx.form;
}
