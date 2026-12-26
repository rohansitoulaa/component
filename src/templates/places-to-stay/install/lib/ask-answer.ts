import type { RequestAnswer } from "@/templates/shared/lib/post-form";

/** What is wrong when it isn't the sending: the first night has passed, or a
    house can't be had any more. The page may be from yesterday. */
export const askProblems = ["over", "changed"] as const;

export type AskAnswer = RequestAnswer & { why?: (typeof askProblems)[number] };
