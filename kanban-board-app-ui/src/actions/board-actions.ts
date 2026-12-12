"use server";

import { authorizedFetch } from "@/lib/api-client";
import { toFirstFieldErrors } from "@/lib/helpers";
import { BoardState, BoardSummary } from "@/types/board";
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

export async function createBoard(prevState: BoardState, formData: FormData): Promise<BoardState> {
    // Validate fields
    const validatedFields = addBoardSchema.safeParse({
        name: formData.get("name"),
        description: formData.get("description"),
    });

    // Return validation errors if present
    if (!validatedFields.success) {
        return {
            success: false,
            message: "Please check your input and try again.",
            fieldErrors: toFirstFieldErrors(validatedFields.error),
        };
    }

    // Send POST request to create board
    const result = await authorizedFetch<BoardSummary>("/api/Board", {
        method: "POST",
        body: JSON.stringify(validatedFields.data),
    });

    if (result.success) {
        revalidatePath("/boards");
        redirect(`/boards/${result.data.id}`);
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

    // Return validation errors if present
    if (!validatedFields.success) {
        return {
            success: false,
            message: "Please check your input and try again.",
            fieldErrors: toFirstFieldErrors(validatedFields.error),
        };
    }

    // Extract validated form data
    const { boardId, name, description } = validatedFields.data;

    // Send PUT request to edit board name/description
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
    // Send DELETE request to delete board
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