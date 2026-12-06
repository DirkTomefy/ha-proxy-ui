import { byId } from "./dom.js";

const TOAST_THEMES = { error: "text-bg-danger", success: "text-bg-success" };
const DEFAULT_THEME = "text-bg-dark";
const TOAST_DURATION_MS = 3800;

export function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast align-items-center border-0 ${TOAST_THEMES[type] || DEFAULT_THEME}`;
    toast.setAttribute("role", "alert");
    toast.innerHTML = `<div class="d-flex"><div class="toast-body"></div></div>`;
    toast.querySelector(".toast-body").textContent = message;
    byId("toast-container").appendChild(toast);
    toast.addEventListener("hidden.bs.toast", () => toast.remove());
    new bootstrap.Toast(toast, { delay: TOAST_DURATION_MS }).show();
}
