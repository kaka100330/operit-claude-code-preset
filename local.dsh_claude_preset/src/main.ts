import SettingsScreen from "./settings.ui.js";
import { configure, initializePreset, onShortcut } from "./preset";
import { enhancePackages, enhanceTools } from "./tools";
import { enhancePlan } from "./planning";
import { PLUGIN_VERSION } from "./version";

export { configure, initializePreset, onShortcut, enhancePackages, enhanceTools, enhancePlan };

ToolPkg.ipc.on("claude-code.settings", configure);

export function registerToolPkg(): boolean {
    // Operit only replays application_on_create for newly registered hooks on a hot update.
    ToolPkg.registerAppLifecycleHook({ id: `claude-card-init-${PLUGIN_VERSION}`, event: "application_on_create", function: initializePreset });
    ToolPkg.registerInputMenuTogglePlugin({ id: "claude-card-switch", function: onShortcut });
    ToolPkg.registerToolPromptComposeHook({ id: "claude-tool-guidance", function: enhanceTools });
    ToolPkg.registerSystemPromptComposeHook({ id: "claude-package-guidance", function: enhancePackages });
    ToolPkg.registerPromptFinalizeHook({ id: "claude-plan", function: enhancePlan });
    ToolPkg.registerPromptEstimateFinalizeHook({ id: "claude-plan-estimate", function: enhancePlan });

    const title = { zh: "Claude Code 角色卡扩展", en: "Claude Code for Characters" };
    const route = "toolpkg:local.dsh_claude_preset:ui:settings";
    ToolPkg.registerUiRoute({ id: "settings", route, runtime: "compose_dsl", screen: SettingsScreen, title, keepAlive: false });
    ToolPkg.registerNavigationEntry({ id: "claude-settings", route, surface: "toolbox", title, icon: "Code", order: 162 });
    return true;
}
