import { apiFetch } from "../../core/api.js";
import { byId, onClick } from "../../core/dom.js";
import { switchTab } from "../../core/tabs.js";
import { showToast } from "../../core/toast.js";

function showValidationBanner(valid, text) {
    const banner = byId("validation-result");
    banner.classList.remove("d-none", "alert-success", "alert-danger");
    banner.classList.add(valid ? "alert-success" : "alert-danger");
    banner.textContent = text;
}

async function validateConfig() {
    try {
        const res = await apiFetch("/config/validate");
        if (res.valid) {
            showValidationBanner(true, "Configuration valide (haproxy -c OK).");
            showToast("Configuration valide !", "success");
            return;
        }
        showValidationBanner(false, `Configuration invalide : ${res.output || "erreur inconnue"}`);
        showToast("Configuration invalide — vérifiez l'onglet haproxy.cfg", "error");
        switchTab("raw");
    } catch (err) {
        showToast(err.message, "error");
    }
}

export const bindValidation = () => onClick("btn-validate", validateConfig);
