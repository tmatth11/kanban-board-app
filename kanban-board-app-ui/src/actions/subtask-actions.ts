"use server";

import { authorizedFetch } from "@/lib/api-client";
import { toFirstFieldErrors } from "@/lib/helpers";
import { Subtask, SubtaskState } from "@/types/subtask";
import z from "zod";

const nameSchema = z
    .string()
    .trim()
    .min(1, "Subtask name cannot be empty.")
    .max(75, "Subtask name cannot exceed 75 characters.");

const addSubtaskSchema = z.object({
    boardTaskId: z.uuid("Board task ID is required."),
    name: nameSchema,
});

export async function createSubtask(
    prevState: SubtaskState,
    formData: FormData,
): Promise<SubtaskState> {
    // Validate fields
    const validatedFields = addSubtaskSchema.safeParse({
        name: formData.get("name"),
        boardTaskId: formData.get("task-id"),
    });

    // Return validation errors if present
    if (!validatedFields.success) {
        return {
            success: false,
            message: "Please check your input and try again.",
            fieldErrors: toFirstFieldErrors(validatedFields.error),
        };
    }

    // Send request to create subtask
    const result = await authorizedFetch<Subtask>("/api/Subtask", {
        method: "POST",
        body: JSON.stringify(validatedFields.data),
    });

    return result;
}

const editSubtaskSchema = z.object({
    subtaskId: z.uuid("Subtask ID is required."),
    name: nameSchema
});

export async function editSubtask(
    prevState: SubtaskState,
    formData: FormData,
): Promise<SubtaskState> {
    // Validate fields
    const validatedFields = editSubtaskSchema.safeParse({
        subtaskId: formData.get("subtask-id"),
        name: formData.get("name"),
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
    const { subtaskId, name } = validatedFields.data;

    // Send PATCH request to modify subtask
    const result = await authorizedFetch<Subtask>(
        `/api/Subtask/${encodeURIComponent(subtaskId)}/name`,
        {
            method: "PATCH",
            body: JSON.stringify({ name }),
        },
    );

    return result;
}

export async function toggleSubtask(subtaskId: string) {
    // Send PATCH request to toggle subtask completion status
    const result = await authorizedFetch<Subtask>(
        `/api/Subtask/${encodeURIComponent(subtaskId)}/toggle`,
        {
            method: "PATCH"
        },
    );

    return result;
}

export async function deleteSubtask(subtaskId: string) {
    // Send DELETE request to remove subtask
    const result = await authorizedFetch<Subtask>(
        `/api/Subtask/${encodeURIComponent(subtaskId)}`,
        {
            method: "DELETE",
        },
    );

    return result;
}

export async function moveSubtask(moveId: string, newPosition: number) {
    // Send PATCH request to move subtask
    const result = await authorizedFetch<Subtask>(
        `/api/Subtask/${encodeURIComponent(moveId)}/move`,
        {
            method: "PATCH",
            body: JSON.stringify({ newPosition }),
        },
    );

    return result;
}