"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.settings = settings;
exports.appliesTo = appliesTo;
function settings() {
    return PluginConfig.use("preset", { cardId: "", appliedVersion: "", tools: true, planning: true, previous: {} });
}
async function appliesTo(payload, feature) {
    const context = payload.metadata?.executionContext;
    if (!context?.chatId || !context.participantId || (payload.chatId && payload.chatId !== context.chatId))
        return false;
    const kind = payload.promptFunctionType || payload.functionType;
    if (kind && kind !== "CHAT")
        return false;
    const state = await settings();
    return state[feature] && state.cardId === context.participantId;
}
