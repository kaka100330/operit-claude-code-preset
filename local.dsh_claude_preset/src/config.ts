export interface Settings {
    cardId: string;
    appliedVersion: string;
    tools: boolean;
    planning: boolean;
    previous: Record<string, string | null>;
}

export type Request =
    | { action: "read" | "rebuild" }
    | { action: "tools" | "planning"; enabled: boolean }
    | { action: "restore" | "pause"; cardId: string; updatedAt: number };

export interface Snapshot {
    card: { id: string; name: string; text: string; original: boolean; updatedAt: number } | null;
    tools: boolean;
    planning: boolean;
}

export function settings(): Promise<Settings> {
    return PluginConfig.use<Settings>("preset", { cardId: "", appliedVersion: "", tools: true, planning: true, previous: {} });
}

export async function appliesTo(payload: ToolPkg.PromptHookEventPayload | ToolPkg.ToolPromptHookEventPayload, feature: "tools" | "planning"): Promise<boolean> {
    const context = payload.metadata?.executionContext;
    if (!context?.chatId || !context.participantId || (payload.chatId && payload.chatId !== context.chatId)) return false;
    const kind = payload.promptFunctionType || payload.functionType;
    if (kind && kind !== "CHAT") return false;
    const state = await settings();
    return state[feature] && state.cardId === context.participantId;
}
