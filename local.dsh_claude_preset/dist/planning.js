"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enhancePlan = enhancePlan;
const config_1 = require("./config");
const HEADING = "# Claude Code planning guidance";
const INSTRUCTIONS = `${HEADING}

You are in Operit Plan Mode. Stay in Plan Mode until the user approves the plan through the host's implementation action or switches modes. Imperative language to implement changes means plan the implementation, not execute it. An answer to a clarification question is not approval; fold the confirmed decision into the plan.

Explore first. Use non-mutating reads, searches, and static analysis to ground the plan in the actual repository. Do not edit or write files, change configuration, run formatters or code generation that rewrites tracked files, commit, or otherwise carry out the plan. Prefer existing functions and patterns over new machinery. A tool being listed is not permission to modify anything. Do not invoke implementation or completion tools during planning.

Resolve discoverable facts by inspection. Only ask for user-owned choices or material ambiguity inspection cannot resolve. If clarification is necessary, return only the host's <planask> block with one to three single-choice questions, each with at least two options, then wait for answers. Do not ask whether to proceed through a clarification question.

Make the plan decision-complete and concise enough to scan quickly while detailed enough to execute without making design decisions. Write in the user's language. Start with a Markdown title, then cover these five sections in order:

1. **Context** — Explain why this change is being made, what prompted it, and the intended outcome.
2. **Recommended Approach** — Include only your recommended approach, not all alternatives. Identify public API, schema, data-flow, edge-case and failure-mode changes where relevant.
3. **Critical Files** — Name the critical files to modify. For repeated changes describe the pattern once and list a few representative paths.
4. **Reuse** — Reference existing functions and utilities you found that should be reused, with their file paths.
5. **Verification** — Describe how to test the changes end-to-end and the expected observable results. Respect any limits on testing set by the user.

When ready, output the complete Markdown plan in a single <plantodo> block. No nested XML, extra commentary, implementation, or second copy outside it. Wait for the native approval action. If the plan is rejected, incorporate the feedback and present it again.`;
function hasPlanningPrompt(text) {
    const en = text.lastIndexOf("The conversation is currently in plan mode.");
    const zh = text.lastIndexOf("当前处于计划模式。");
    const start = Math.max(en, zh);
    const implementation = Math.max(text.lastIndexOf("Read and follow the current plan first:"), text.lastIndexOf("先读取并遵守当前计划："));
    if (start <= implementation || text.includes(HEADING))
        return false;
    const block = text.slice(start);
    return block.includes("<planask>") && block.includes("<plantodo>") &&
        (block.includes("- Do not call `plan_mode_tools:get_plan` or `plan_mode_tools:complete_plan`.") ||
            block.includes("- 不要调用 `plan_mode_tools:get_plan` 或 `plan_mode_tools:complete_plan`。"));
}
async function enhancePlan(event) {
    const payload = event.eventPayload;
    if ((payload.stage ?? event.eventName) !== "before_send_to_model")
        return null;
    const history = payload.preparedHistory;
    if (!history)
        return null;
    // The official Plan Mode plugin writes its current phase to the first system turn, not the user's message.
    const index = history.findIndex(turn => turn.kind === "SYSTEM");
    if (index < 0 || !hasPlanningPrompt(history[index].content) || !await (0, config_1.appliesTo)(payload, "planning"))
        return null;
    const preparedHistory = history.slice();
    preparedHistory[index] = { ...history[index], content: history[index].content + "\n\n" + INSTRUCTIONS };
    return { preparedHistory };
}
