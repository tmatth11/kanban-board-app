"use server";

import { authorizedFetch } from "@/lib/api-client";
import { toFirstFieldErrors, toSubtaskFieldErrors } from "@/lib/helpers";
import { BoardTaskDetails, BoardTaskState } from "@/types/board-task";
import z from "zod";

const convertEmptyToNull = (schema: z.ZodString) =>
    schema.transform((val) => (val === "" ? null : val));

const addBoardTaskSchema = z.object({
    columnId: z.uuid("Column ID is required."),
    title: z
        .string()
        .trim()
        .min(1, "Board task name cannot be empty.")
        .max(75, "Board task name must not exceed 75 characters."),
    description: convertEmptyToNull(
        z
            .string()
            .trim()
            .max(
                5000,
                "Board task description must not exceed 5000 characters.",
            ),
    ),
    subtasks: z.array(
        z
            .string()
            .trim()
            .min(1, "Subtask names cannot be empty.")
            .max(75, "Subtask names must not exceed 75 characters."),
    ),
});

export async function createBoardTask(
    prevState: BoardTaskState,
    formData: FormData,
): Promise<BoardTaskState> {
    // Validate fields
    const validatedFields = addBoardTaskSchema.safeParse({
        columnId: formData.get("column-id"),
        title: formData.get("title"),
        description: formData.get("description"),
        subtasks: formData.getAll("subtasks"),
    });

    // Return validation errors if present
    if (!validatedFields.success) {
        return {
            success: false,
            message: "Please check your input and try again.",
            fieldErrors: {
                ...toFirstFieldErrors(validatedFields.error),
                ...toSubtaskFieldErrors(validatedFields.error),
            },
        };
    }

    // Extract relevant form data
    const { columnId, title, description, subtasks } = validatedFields.data;

    // Send POST request to create board task
    const result = await authorizedFetch<BoardTaskDetails>("/api/BoardTask", {
        method: "POST",
        body: JSON.stringify({
            columnId,
            title,
            description,
            subtasks: subtasks.map((name) => ({ name })),
        }),
    });

    return result;
}

const editBoardTaskTitleSchema = z.object({
    boardTaskId: z.uuid("Board task ID is required."),
    title: z
        .string()
        .trim()
        .min(1, "Board task name cannot be empty.")
        .max(75, "Board task name must not exceed 75 characters."),
});

export async function editBoardTaskTitle(
    prevState: BoardTaskState,
    formData: FormData,
): Promise<BoardTaskState> {
    // Validate fields
    const validatedFields = editBoardTaskTitleSchema.safeParse({
        boardTaskId: formData.get("board-task-id"),
        title: formData.get("title"),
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
    const { boardTaskId, title } = validatedFields.data;

    // Send PATCH request to edit board task title
    const result = await authorizedFetch<BoardTaskDetails>(
        `/api/BoardTask/${encodeURIComponent(boardTaskId)}/title`,
        {
            method: "PATCH",
            body: JSON.stringify({
                title,
            }),
        },
    );

    return result;
}

const editBoardTaskDescriptionSchema = z.object({
    boardTaskId: z.uuid("Board task ID is required."),
    description: convertEmptyToNull(
        z
            .string()
            .trim()
            .max(
                5000,
                "Board task description must not exceed 5000 characters.",
            ),
    ),
});

export async function editBoardTaskDescription(
    prevState: BoardTaskState,
    formData: FormData,
): Promise<BoardTaskState> {
    // Validate fields
    const validatedFields = editBoardTaskDescriptionSchema.safeParse({
        boardTaskId: formData.get("board-task-id"),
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

    const { boardTaskId, description } = validatedFields.data;

    // Send PATCH request to edit board task description
    const result = await authorizedFetch<BoardTaskDetails>(
        `/api/BoardTask/${encodeURIComponent(boardTaskId)}/description`,
        {
            method: "PATCH",
            body: JSON.stringify({
                description,
            }),
        },
    );

    return result;
}

export async function deleteBoardTask(boardTaskId: string) {
    // Send DELETE request to remove boardTask
    const result = await authorizedFetch(
        `/api/BoardTask/${encodeURIComponent(boardTaskId)}`,
        {
            method: "DELETE",
        },
    );

    return result;
}

export async function moveBoardTask(
    taskId: string,
    targetColumnId: string,
    newPosition: number,
) {
    // Send PATCH request to move boardTask
    const result = await authorizedFetch(
        `/api/BoardTask/${encodeURIComponent(taskId)}/move`,
        {
            method: "PATCH",
            body: JSON.stringify({ targetColumnId, newPosition }),
        },
    );

    return result;
}

export async function getBoardTask(taskId: string) {
    // Send GET request to get board task by ID and return result
    return authorizedFetch<BoardTaskDetails>(
        `/api/BoardTask/${encodeURIComponent(taskId)}`,
        {
            method: "GET",
        },
    );
}
