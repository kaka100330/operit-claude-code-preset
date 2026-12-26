import { characters, type Character } from "./characters";
import { settings, type Request, type Settings, type Snapshot } from "./config";
import { BEHAVIOR } from "./prompts/behavior";
import { PLUGIN_VERSION } from "./version";

const MARK = "local.dsh_claude_preset/claude-code";
const SHORTCUT = "claude_code_character";
let pendingCard: Promise<Character | null> | undefined;

async function presetAvatar(): Promise<string> {
    // The resource extraction path is temporary; the character must survive cache cleanup.
    const directory = ToolPkg.getSpaceDataDir().replace(/\/$/, "") + "/avatars";
    const filename = `claude-avatar-${PLUGIN_VERSION}.png`;
    const uri = `${directory}/${filename}`;
    if ((await Tools.Files.exists(uri)).exists) return uri;
    const created = await Tools.Files.mkdir(directory, true);
    if (!created.successful) throw new Error(created.details);
    const source = await ToolPkg.readResource("claude_avatar", filename);
    const copied = await Tools.Files.copy(source, uri);
    if (!copied.successful) throw new Error(copied.details);
    return uri;
}

async function resolveCard(state: Settings, rebuild: boolean): Promise<Character | null> {
    const cards = await characters.list();
    const matches = cards.filter(card => state.cardId ? card.id === state.cardId : card.marks === MARK);
    if (matches.length > 1) throw new Error("存在多张带预设标记的角色卡，请在角色卡管理中仅保留原卡的来源标记。");
    const existing = matches[0];
    if (existing && state.cardId === existing.id && state.appliedVersion === PLUGIN_VERSION) return existing;
    if (!existing && state.cardId && !rebuild) return null;

    const fields = {
        characterSetting: BEHAVIOR,
        avatarUri: await presetAvatar(),
        description: `Claude Code for Operit · v${PLUGIN_VERSION} · based on dsh-claude-preset 1.0.4`,
    };
    let card: Character;
    if (existing) {
        card = await characters.update(existing.id, fields);
    } else {
        const names = new Set(cards.map(item => item.name.trim()));
        let name = "Claude Code";
        for (let n = 2; names.has(name); n++) name = `Claude Code (${n})`;
        card = await characters.create({ name, marks: MARK, ...fields });
    }
    if (state.cardId !== card.id) {
        state.cardId = card.id;
        state.previous = {};
    }
    state.appliedVersion = PLUGIN_VERSION;
    await PluginConfig.flush(state);
    return card;
}

async function presetCard(state: Settings, rebuild = false): Promise<Character | null> {
    if (pendingCard) {
        const card = await pendingCard;
        // A simultaneous settings read can report a missing card before activation can recreate it.
        if (card || !rebuild) return card;
    }
    return pendingCard ??= resolveCard(state, rebuild).finally(() => { pendingCard = undefined; });
}

export async function initializePreset(): Promise<void> {
    await presetCard(await settings(), true);
}

export async function configure(request: Request): Promise<Snapshot> {
    const state = await settings();
    let card = await presetCard(state, request.action === "rebuild");
    if (request.action === "pause" || request.action === "restore") {
        if (!card || card.id !== request.cardId || card.updatedAt !== request.updatedAt) {
            throw new Error("角色卡已变更，请刷新后再操作。");
        }
        if (request.action === "pause" && card.characterSetting !== BEHAVIOR) {
            throw new Error("自定义文案请在角色卡中管理，扩展不会自动清空。");
        }
        card = await characters.update(card.id, { characterSetting: request.action === "pause" ? "" : BEHAVIOR });
    } else if (request.action === "tools" || request.action === "planning") {
        state[request.action] = request.enabled;
        await PluginConfig.flush(state);
    }
    return {
        card: card && {
            id: card.id, name: card.name, text: card.characterSetting,
            original: card.characterSetting === BEHAVIOR, updatedAt: card.updatedAt,
        },
        tools: state.tools,
        planning: state.planning,
    };
}

export async function onShortcut(event: ToolPkg.InputMenuToggleHookEvent): Promise<ToolPkg.InputMenuToggleObjectResult | null> {
    const { action, chatId, toggleId } = event.eventPayload;
    if (!chatId || (action !== "create" && !(action === "toggle" && toggleId === SHORTCUT))) return null;
    const state = await settings();
    const current = await characters.binding(chatId);
    if (current?.selection.startsWith("group:")) return null;
    const active = !!state.cardId && current?.selection === `card:${state.cardId}`;
    const key = `chat:${chatId}`;
    if (action === "create") {
        return { toggles: [{
            id: SHORTCUT, title: "Claude Code", icon: "Code", slot: "general", isChecked: active,
            description: active
                ? state.previous[key] ? "切回上一个角色配置" : "切回普通模型对话"
                : "仅在本对话切换到编程角色卡",
        }] };
    }

    if (active) {
        const target = state.previous[key];
        if (target === null) await characters.unbind(chatId);
        else await characters.bind(chatId, target ?? "model:chat");
        const previous = { ...state.previous };
        delete previous[key];
        state.previous = previous;
    } else {
        const card = await presetCard(state);
        if (!card) throw new Error("Claude Code 角色卡已删除，请在工具箱的角色卡扩展中重建。");
        await characters.bind(chatId, `card:${card.id}`);
        state.previous = { ...state.previous, [key]: current?.selection ?? null };
    }
    await PluginConfig.flush(state);
    return null;
}
