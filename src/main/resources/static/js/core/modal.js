import { byId } from "./dom.js";

const instance = (id) => bootstrap.Modal.getOrCreateInstance(byId(id));

export function openModal(id, focusId = null) {
    const element = byId(id);
    if (focusId) {
        element.addEventListener("shown.bs.modal", () => byId(focusId).focus(), { once: true });
    }
    instance(id).show();
}

export const closeModal = (id) => instance(id).hide();
