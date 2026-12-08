"use client";

import { moveColumn } from "@/actions/column-actions";
import { moveBoardTask } from "@/actions/task-actions";
import { POSITION_GAP } from "@/constants";
import {
    BoardColumnsContextValue,
    BoardTaskDetails,
    BoardTasks,
    Column,
} from "@/types";
import { createContext, useContext, useEffect, useRef, useState } from "react";

const BoardColumnsContext = createContext<BoardColumnsContextValue | null>(
    null,
);

// Verifies the context is being used correctly
export function useBoardColumns() {
    const ctx = useContext(BoardColumnsContext);
    if (!ctx)
        throw new Error(
            "useBoardColumns must be used in BoardColumnsProvider)",
        );

    return ctx;
}

// Calculates the position of the moved column
function computePosition(items: { position: number }[], index: number) {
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

// Convert board task detail object to board task summary object
const toSummary = (t: BoardTaskDetails): BoardTasks => ({
    id: t.id,
    columnId: t.columnId,
    title: t.title,
    position: t.position,
    completedSubtasksCount: t.subtasks.filter((s) => s.isCompleted).length,
    totalSubtasksCount: t.subtasks.length,
});

export default function BoardColumnsProvider({
    initialColumns,
    children,
}: {
    initialColumns: Column[];
    children: React.ReactNode;
}) {
    const [columns, setColumns] = useState(initialColumns);
    const columnsRef = useRef(columns);

    useEffect(() => {
        columnsRef.current = columns;
    });

    const addColumn = (column: Column) => {
        setColumns((cols) => [...cols, column]);
    };

    const updateColumn = (column: Column) =>
        // Update changed column name and color in state
        setColumns((cols) =>
            cols.map((c) =>
                c.id === column.id
                    ? { ...c, name: column.name, color: column.color }
                    : c,
            ),
        );

    const removeColumn = (columnId: string) =>
        setColumns((cols) => cols.filter((c) => c.id !== columnId));

    const reorderColumns = async (next: Column[], movedId: string) => {
        const previous = columns;
        const index = next.findIndex((c) => c.id === movedId);
        const newPosition = computePosition(next, index);

        // Update new position in state
        setColumns(
            next.map((c) =>
                c.id === movedId ? { ...c, position: newPosition } : c,
            ),
        );

        const result = await moveColumn(movedId, newPosition);

        if (!result.success) {
            setColumns(previous);
            return result.message;
        }

        return null;
    };

    const addTask = (task: BoardTaskDetails) =>
        setColumns((cols) =>
            cols.map((c) =>
                c.id === task.columnId
                    ? { ...c, boardTasks: [...c.boardTasks, toSummary(task)] }
                    : c,
            ),
        );

    const updateTask = (taskId: string, patch: Partial<BoardTasks>) =>
        setColumns((cols) =>
            cols.map((c) => ({
                ...c,
                boardTasks: c.boardTasks.map((t) =>
                    t.id === taskId ? { ...t, ...patch } : t,
                ),
            })),
        );

    const removeTask = (taskId: string) =>
        setColumns((cols) =>
            cols.map((c) => ({
                ...c,
                boardTasks: c.boardTasks.filter((t) => t.id !== taskId),
            })),
        );

    const commitTaskMove = async (taskId: string, snapshot: Column[]) => {
        const current = columnsRef.current;
        
        // Find column ID that contains the board task the user has moved
        const target = current.find((c) =>
            c.boardTasks.some((t) => t.id == taskId),
        );

        if (!target) return;

        // Find index of the moved board task in the column
        const index = target.boardTasks.findIndex((t) => t.id === taskId);

        // Check if the board task is still in the column
        const origin = snapshot.find((c) =>
            c.boardTasks.some((t) => t.id === taskId),
        );

        // Check if the board task actually moved in the column
        const originIndex = origin?.boardTasks.findIndex(
            (t) => t.id === taskId,
        );

        // Exit early if board task hasn't changed position
        if (origin?.id === target.id && originIndex === index) return;

        // Calculate new position of moved board task
        const newPosition = computePosition(target.boardTasks, index);

        // Update column position in state
        setColumns((cols) =>
            cols.map((c) => ({
                ...c,
                boardTasks: c.boardTasks.map((t) =>
                    t.id === taskId
                        ? { ...t, columnId: target.id, position: newPosition }
                        : t,
                ),
            })),
        );

        // Execute server action to move board task
        const result = await moveBoardTask(taskId, target.id, newPosition);
        if (!result.success) {
            setColumns(snapshot);
        }
    };

    return (
        <BoardColumnsContext.Provider
            value={{
                columns,
                addColumn,
                updateColumn,
                removeColumn,
                reorderColumns,
                setColumns,
                addTask,
                updateTask,
                removeTask,
                commitTaskMove
            }}
        >
            {children}
        </BoardColumnsContext.Provider>
    );
}
