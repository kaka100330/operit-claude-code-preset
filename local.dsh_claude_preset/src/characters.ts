const PROVIDER = "com.operit.character_cards";

export interface Character {
    id: string;
    name: string;
    description: string;
    avatarUri: string | null;
    characterSetting: string;
    marks: string;
    updatedAt: number;
}

interface Binding {
    chatId: string;
    selection: string;
}

type PresetFields = Pick<Character, "characterSetting" | "avatarUri" | "description">;
type NewCharacter = Pick<Character, "name" | "marks"> & PresetFields;

export const characters = {
    list(): Promise<Character[]> {
        return ToolPkg.callDependency(PROVIDER, "character.list", {});
    },
    create(values: NewCharacter): Promise<Character> {
        return ToolPkg.callDependency(PROVIDER, "character.create", { values });
    },
    update(id: string, changes: Partial<PresetFields>): Promise<Character> {
        return ToolPkg.callDependency(PROVIDER, "character.update", { id, changes });
    },
    binding(chatId: string): Promise<Binding | null> {
        return ToolPkg.callDependency(PROVIDER, "chat.configuration.binding.find", { chatId });
    },
    bind(chatId: string, selection: string): Promise<Binding> {
        return ToolPkg.callDependency(PROVIDER, "chat.configuration.binding.write", { chatId, selection });
    },
    unbind(chatId: string): Promise<{ chatId: string; deleted: boolean }> {
        return ToolPkg.callDependency(PROVIDER, "chat.configuration.binding.delete", { chatId });
    },
};
