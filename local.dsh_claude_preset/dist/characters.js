"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.characters = void 0;
const PROVIDER = "com.operit.character_cards";
exports.characters = {
    list() {
        return ToolPkg.callDependency(PROVIDER, "character.list", {});
    },
    create(values) {
        return ToolPkg.callDependency(PROVIDER, "character.create", { values });
    },
    update(id, changes) {
        return ToolPkg.callDependency(PROVIDER, "character.update", { id, changes });
    },
    binding(chatId) {
        return ToolPkg.callDependency(PROVIDER, "chat.configuration.binding.find", { chatId });
    },
    bind(chatId, selection) {
        return ToolPkg.callDependency(PROVIDER, "chat.configuration.binding.write", { chatId, selection });
    },
    unbind(chatId) {
        return ToolPkg.callDependency(PROVIDER, "chat.configuration.binding.delete", { chatId });
    },
};
