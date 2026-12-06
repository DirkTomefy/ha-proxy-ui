const hooks = {};

export function onTabShown(tabName, hook) {
    hooks[tabName] = hook;
}

function updateTabButtons(tabName) {
    document.querySelectorAll("[data-tab]").forEach((btn) => {
        const active = btn.dataset.tab === tabName;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
    });
}

function updateTabPanels(tabName) {
    document.querySelectorAll(".tab-pane").forEach((panel) => {
        const active = panel.id === `tab-${tabName}`;
        panel.classList.toggle("active", active);
        panel.classList.toggle("show", active);
    });
}

export function switchTab(tabName) {
    updateTabButtons(tabName);
    updateTabPanels(tabName);
    hooks[tabName]?.();
}

export function bindTabs() {
    document.querySelectorAll("[data-tab]").forEach((btn) => {
        btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
}
