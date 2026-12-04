"use server";

import { authorizedFetch } from "@/lib/api-client";
import { BoardState, BoardSummary } from "@/types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import z from "zod";

const convertEmptyToNull = z
    .string()
    .trim()
    .transform((val) => (val === "" ? null : val));

const addBoardSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Board name cannot be empty.")
        .max(75, "Board name must not exceed 75 characters."),
    description: convertEmptyToNull,
});

function toFirstFieldErrors<T>(error: z.ZodError<T>): Record<string, string[]> {
    const { fieldErrors } = z.flattenError(error);
    const result: Record<string, string[]> = {};

    for (const [key, messages] of Object.entries(fieldErrors)) {
        if (Array.isArray(messages) && messages[0]) {
            result[key] = [messages[0]];
        }
    }

    return result;
}

export async function createBoard(prevState: BoardState, formData: FormData): Promise<BoardState> {
    // Validate fields
    const validatedFields = addBoardSchema.safeParse({
        name: formData.get("name"),
        description: formData.get("description"),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: "Please check your input and try again.",
            fieldErrors: toFirstFieldErrors(validatedFields.error),
        };
    }

    const result = await authorizedFetch<BoardSummary>("/api/Board", {
        method: "POST",
        body: JSON.stringify(validatedFields.data),
    });

    if (result.success) {
        revalidatePath("/boards");
        redirect("/boards");
    }

    return result;
}

const editBoardSchema = addBoardSchema.extend({
    boardId: z.string().min(1, "Board ID is required."),
});

export async function editBoard(prevState: BoardState, formData: FormData): Promise<BoardState> {
    // Validate fields
    const validatedFields = editBoardSchema.safeParse({
        boardId: formData.get("board-id"),
        name: formData.get("name"),
        description: formData.get("description"),
    });

    if (!validatedFields.success) {
        return {
            success: false,
            message: "Please check your input and try again.",
            fieldErrors: toFirstFieldErrors(validatedFields.error),
        };
    }

    const { boardId, name, description } = validatedFields.data;

    const result = await authorizedFetch<BoardSummary>(
        `/api/Board/${encodeURIComponent(boardId)}`,
        {
            method: "PUT",
            body: JSON.stringify({ name, description }),
        },
    );

    if (result.success) {
        revalidatePath("/boards");
        revalidatePath(`/edit-board/${boardId}`);
        redirect(`/boards/${boardId}`);
    }

    return result;
}

export default async function deleteBoard(boardId: string) {
    const result = await authorizedFetch(
        `/api/Board/${encodeURIComponent(boardId)}`,
        {
            method: "DELETE"
        },
    );

    if (result.success) {
        revalidatePath("/boards");
        redirect("/boards");
    }

    return result;
}