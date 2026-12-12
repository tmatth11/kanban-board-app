"use server";

import { authorizedFetch } from "@/lib/api-client";
import { toFirstFieldErrors } from "@/lib/helpers";
import { Color, Column, ColumnState } from "@/types/column";
import z from "zod";

const columnSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Column name cannot be empty.")
        .max(75, "Column name must not exceed 75 characters."),
    color: z.enum(Color, {
        message: "Please select a valid label color",
    }),
});

const addColumnSchema = columnSchema.extend({
    boardId: z.uuid("Board ID is required."),
});

export async function createColumn(
    prevState: ColumnState,
    formData: FormData,
): Promise<ColumnState> {
    // Validate fields
    const validatedFields = addColumnSchema.safeParse({
        name: formData.get("name"),
        color: formData.get("color"),
        boardId: formData.get("board-id"),
    });

    // Return validation errors if present
    if (!validatedFields.success) {
        return {
            success: false,
            message: "Please check your input and try again.",
            fieldErrors: toFirstFieldErrors(validatedFields.error),
        };
    }

    // Send request to create column
    const result = await authorizedFetch<Column>("/api/Column", {
        method: "POST",
        body: JSON.stringify(validatedFields.data),
    });

    return result;
}

const editColumnSchema = columnSchema.extend({
    columnId: z.string().min(1, "Column ID is required."),
});

export async function editColumn(
    prevState: ColumnState,
    formData: FormData,
): Promise<ColumnState> {
    // Validate fields
    const validatedFields = editColumnSchema.safeParse({
        columnId: formData.get("column-id"),
        name: formData.get("name"),
        color: formData.get("color"),
    });

    // Return validation errors if present
    if (!validatedFields.success) {
        return {
            success: false,
            message: "Please check your input and try again.",
            fieldErrors: toFirstFieldErrors(validatedFields.error),
        };
    }

    // Extract relevant form data
    const { columnId, name, color } = validatedFields.data;

    // Send PUT request to modify column
    const result = await authorizedFetch<Column>(
        `/api/Column/${encodeURIComponent(columnId)}`,
        {
            method: "PUT",
            body: JSON.stringify({ name, color }),
        },
    );

    return result;
}

export async function deleteColumn(columnId: string) {
    // Send DELETE request to remove column
    const result = await authorizedFetch<Column>(
        `/api/Column/${encodeURIComponent(columnId)}`,
        {
            method: "DELETE",
        },
    );

    return result;
}

export async function moveColumn(moveId: string, newPosition: number) {
    // Send PATCH request to move column
    const result = await authorizedFetch<Column>(
        `/api/Column/${encodeURIComponent(moveId)}/move`,
        {
            method: "PATCH",
            body: JSON.stringify({ newPosition }),
        },
    );

    return result;
}
