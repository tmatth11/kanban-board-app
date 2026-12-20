import { POSITION_GAP } from "@/constants";
import z from "zod";

export function toFirstFieldErrors<T>(error: z.ZodError<T>): Record<string, string[]> {
    const { fieldErrors } = z.flattenError(error);
    const result: Record<string, string[]> = {};

    for (const [key, messages] of Object.entries(fieldErrors)) {
        if (Array.isArray(messages) && messages[0]) {
            result[key] = [messages[0]];
        }
    }

    return result;
}

export function toSubtaskFieldErrors(error: z.ZodError) {
    const errors: Record<string, string[]> = {};

    for (const issue of error.issues) {
        if (issue.path[0] === "subtasks" && typeof issue.path[1] === "number") {
            errors[`subtask-${issue.path[1]}`] ??= [issue.message];
        }
    }

    return errors;
}

// Calculates the position of the moved column
export function computePosition(items: { position: number }[], index: number) {
    // Index of item to the left of moved item
    const prev = items[index - 1]?.position;
    // Index of column to the right of moved column/ board task
    const after = items[index + 1]?.position;

    // There are no items before and after the moved item
    if (prev === undefined && after === undefined) return POSITION_GAP;

    // There are no items before the moved item
    if (prev === undefined) return after! / 2;

    // There are no items after the moved item
    if (after === undefined) return prev + POSITION_GAP;

    // There are items before and after the moved item
    return (prev + after) / 2;
}

export const getDeploymentURL = () => {
    if (process.env.VERCEL_ENV === "production") {
        return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || "kanban-board-app-ui.vercel.app"}`;
    }

    if (process.env.VERCEL_URL) {
        return `https://${process.env.VERCEL_URL}`;
    }

    return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
};