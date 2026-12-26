import type { ComposeDslContext, ComposeNode } from "../../types/v201/compose-dsl";
import type { Request, Snapshot } from "./config";

export default function SettingsScreen(ctx: ComposeDslContext): ComposeNode {
    const { UI, Modifier: M } = ctx;
    const colors = ctx.MaterialTheme.colorScheme;
    const [data, setData] = ctx.useState<Snapshot | null>("data", null);
    const [busy, setBusy] = ctx.useState("busy", false);
    const [message, setMessage] = ctx.useState("message", "");
    const [confirm, setConfirm] = ctx.useState("confirm", false);
    const [preview, setPreview] = ctx.useState("preview", false);

    async function request(input: Request): Promise<void> {
        if (busy) return;
        setBusy(true);
        setConfirm(false);
        setMessage("");
        try {
            const result = await ToolPkg.ipc.call<Request, Snapshot>("claude-code.settings", input, { targetRuntime: "main" });
            setData(result);
            if (!result.card?.text) setPreview(false);
        } catch (error) {
            setMessage(error instanceof Error ? error.message : String(error));
        } finally {
            setBusy(false);
        }
    }

    ctx.useEffect("open", () => {
        void request({ action: "read" });
        return () => {};
    }, []);

    function hint(text: string): ComposeNode {
        return UI.Text({ text, style: "bodyMedium", color: colors.onSurfaceVariant });
    }

    function option(label: string, detail: string, checked: boolean, change: (value: boolean) => void, editable = true): ComposeNode {
        return UI.Row({ fillMaxWidth: true, spacing: 18, verticalAlignment: "center" }, [
            UI.Column({ weight: 1, spacing: 5 }, [
                UI.Text({ text: label, style: "titleMedium", color: colors.onSurface }),
                hint(detail),
            ]),
            UI.Switch({ checked, enabled: editable && !busy, onCheckedChange: change }),
        ]);
    }

    const content: ComposeNode[] = [];
    const card = data?.card;
    const status = !data ? (message ? "角色卡读取失败" : "正在读取角色卡…")
        : !card ? "关联的角色卡已移除" : "已加入角色卡 · 由当前对话的角色选择决定是否使用";
    content.push(UI.Card({ fillMaxWidth: true, containerColor: "#292824", shape: { cornerRadius: 18 }, elevation: 0 },
        UI.Column({ modifier: M.fillMaxWidth().padding(20), spacing: 12 }, [
            UI.Row({ fillMaxWidth: true, spacing: 12, verticalAlignment: "center" }, [
                UI.Text({ text: ">_", color: "#E6B49C", style: "headlineSmall", fontFamily: "monospace", fontWeight: "bold" }),
                UI.Text({ text: card?.name ?? "Claude Code", style: "headlineSmall", weight: 1, color: "#FAF7F2" }),
            ]),
            UI.Text({ text: status, color: "#FAF7F2", style: "bodyMedium" }),
        ])));

    if (message) content.push(UI.Text({ text: message, color: colors.error, style: "bodyMedium" }));
    if (data && !card) {
        content.push(hint("重新启用扩展时会自动补建，也可立即重建。新卡不会还原已删除的记忆或自动切换对话。"),
            UI.Button({ text: "重新创建角色卡", enabled: !busy, onClick: () => request({ action: "rebuild" }) }));
    }
    if (data && card) {
        const customized = !!card.text && !card.original;
        const promptState = !card.text ? "角色设定为空。开启后把内置英文稿写回本卡。"
            : customized ? "角色设定已自定义。请在原生角色卡中编辑，同版本重新启用不会覆盖。"
                : "使用内置英文稿。关闭只清空本卡的内置角色设定，不删除角色、标签或记忆。";
        const controls: ComposeNode[] = [
            option("英文行为提示词", promptState, !!card.text, enabled => {
                void request({ action: enabled ? "restore" : "pause", cardId: card.id, updatedAt: card.updatedAt });
            }, !customized),
        ];
        if (card.text) {
            const actions = [UI.OutlinedButton({ onClick: () => setPreview(!preview) },
                UI.Text({ text: preview ? "收起正文" : "查看角色设定", inheritStyle: true }))];
            if (customized) actions.push(UI.TextButton({ text: "恢复内置稿", enabled: !busy, onClick: () => setConfirm(true) }));
            controls.push(UI.FlowRow({ spacing: 8, runSpacing: 6 }, actions));
        }
        if (confirm && customized) {
            controls.push(UI.Text({ text: "将替换本卡的自定义角色设定，其他字段不变。确认前请自行保留原文。", color: colors.error, style: "bodyMedium" }),
                UI.FlowRow({ spacing: 8, runSpacing: 6 }, [
                    UI.OutlinedButton({ onClick: () => setConfirm(false) }, UI.Text({ text: "取消", inheritStyle: true })),
                    UI.Button({ text: "确认替换", enabled: !busy, onClick: () => request({ action: "restore", cardId: card.id, updatedAt: card.updatedAt }) }),
                ]));
        }
        controls.push(UI.Divider({ color: colors.outlineVariant }),
            option("工具描述增强", "在原有说明后补充使用建议，不更改工具参数或访问权限。", data.tools,
                enabled => { void request({ action: "tools", enabled }); }),
            UI.Divider({ color: colors.outlineVariant }),
            option("Plan Mode 增强", "为官方计划模式补充五段式方案。请在对话中单独开启「计划模式」。", data.planning,
                enabled => { void request({ action: "planning", enabled }); }));
        content.push(UI.Column({ fillMaxWidth: true, spacing: 16 }, controls),
            hint("升级插件会用内置内容替换本卡的角色设定、头像和描述，包括已清空或自定义的内容。"),
            hint("设置自动保存。单聊可用输入菜单的 Claude Code 开关切换；群聊按实际发言角色生效。切换原生角色卡也可以退出预设。"));
    }
    content.push(UI.FlowRow({ spacing: 8, runSpacing: 6 }, [
        UI.FilledTonalButton({ text: "管理角色卡", onClick: async () => {
            try { await ctx.navigate("toolpkg:com.operit.character_cards:ui:main"); }
            catch (error) { setMessage(error instanceof Error ? error.message : String(error)); }
        } }),
        UI.TextButton({ text: busy ? "请稍候…" : "刷新", enabled: !busy, onClick: () => request({ action: "read" }) }),
    ]));
    if (preview && card?.text) content.push(UI.Divider({ color: colors.outlineVariant }),
        UI.SelectableText({ text: card.text, style: "bodyMedium", color: colors.onSurface }));
    return UI.ScrollArea({ key: "preset-scroll", modifier: M.fillMaxSize(), thumbVisibility: true },
        UI.Box({ contentAlignment: "topCenter", modifier: M.fillMaxWidth().padding(18, 16, 18, 28) },
            UI.Column({ modifier: M.widthIn(0, 660).fillMaxWidth(), spacing: 20 }, content)));
}
