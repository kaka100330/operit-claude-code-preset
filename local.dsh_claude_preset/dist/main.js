"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enhancePlan = exports.enhanceTools = exports.enhancePackages = exports.onShortcut = exports.initializePreset = exports.configure = void 0;
exports.registerToolPkg = registerToolPkg;
const settings_ui_js_1 = require("./settings.ui.js");
const preset_1 = require("./preset");
Object.defineProperty(exports, "configure", { enumerable: true, get: function () { return preset_1.configure; } });
Object.defineProperty(exports, "initializePreset", { enumerable: true, get: function () { return preset_1.initializePreset; } });
Object.defineProperty(exports, "onShortcut", { enumerable: true, get: function () { return preset_1.onShortcut; } });
const tools_1 = require("./tools");
Object.defineProperty(exports, "enhancePackages", { enumerable: true, get: function () { return tools_1.enhancePackages; } });
Object.defineProperty(exports, "enhanceTools", { enumerable: true, get: function () { return tools_1.enhanceTools; } });
const planning_1 = require("./planning");
Object.defineProperty(exports, "enhancePlan", { enumerable: true, get: function () { return planning_1.enhancePlan; } });
const version_1 = require("./version");
ToolPkg.ipc.on("claude-code.settings", preset_1.configure);
function registerToolPkg() {
    // Operit only replays application_on_create for newly registered hooks on a hot update.
    ToolPkg.registerAppLifecycleHook({ id: `claude-card-init-${version_1.PLUGIN_VERSION}`, event: "application_on_create", function: preset_1.initializePreset });
    ToolPkg.registerInputMenuTogglePlugin({ id: "claude-card-switch", function: preset_1.onShortcut });
    ToolPkg.registerToolPromptComposeHook({ id: "claude-tool-guidance", function: tools_1.enhanceTools });
    ToolPkg.registerSystemPromptComposeHook({ id: "claude-package-guidance", function: tools_1.enhancePackages });
    ToolPkg.registerPromptFinalizeHook({ id: "claude-plan", function: planning_1.enhancePlan });
    ToolPkg.registerPromptEstimateFinalizeHook({ id: "claude-plan-estimate", function: planning_1.enhancePlan });
    const title = { zh: "Claude Code 角色卡扩展", en: "Claude Code for Characters" };
    const route = "toolpkg:local.dsh_claude_preset:ui:settings";
    ToolPkg.registerUiRoute({ id: "settings", route, runtime: "compose_dsl", screen: settings_ui_js_1.default, title, keepAlive: false });
    ToolPkg.registerNavigationEntry({ id: "claude-settings", route, surface: "toolbox", title, icon: "Code", order: 162 });
    return true;
}
