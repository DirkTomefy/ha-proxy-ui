import { onClick } from "./core/dom.js";
import { bindTabs, onTabShown, switchTab } from "./core/tabs.js";
import { bindRawConfig, loadRawConfig } from "./features/config/rawConfig.js";
import { bindValidation } from "./features/config/validation.js";
import { bindRedis, loadRedis } from "./features/redis/redisController.js";
import { bindSectionForm } from "./features/sections/sectionForm.js";
import { loadSections } from "./features/sections/sectionsData.js";
import { bindSectionsGrid } from "./features/sections/sectionsGrid.js";
import { bindServerForm } from "./features/servers/serverForm.js";
import { bindStats, loadStats, startAutoRefresh } from "./features/stats/statsController.js";
import { loadPendingStatus } from "./features/system/pending.js";
import { bindRestart } from "./features/system/restart.js";

function bindAll() {
    bindTabs();
    onClick("btn-go-config", () => switchTab("config"));
    bindValidation();
    bindRestart();
    bindStats();
    bindSectionForm();
    bindServerForm();
    bindSectionsGrid();
    bindRawConfig();
    bindRedis();
}

function loadInitialData() {
    loadStats();
    loadSections();
    loadPendingStatus();
    startAutoRefresh();
}

onTabShown("raw", loadRawConfig);
onTabShown("config", loadSections);
onTabShown("redis", loadRedis);
bindAll();
loadInitialData();
