export const byId = (id) => document.getElementById(id);

export const setHidden = (id, hidden) => byId(id).classList.toggle("d-none", hidden);

export const getValue = (id) => byId(id).value;

export const getTrimmed = (id) => byId(id).value.trim();

export const setValue = (id, value) => {
    byId(id).value = value;
};

export const setText = (id, text) => {
    byId(id).textContent = text;
};

export const onClick = (id, handler) => byId(id).addEventListener("click", handler);
