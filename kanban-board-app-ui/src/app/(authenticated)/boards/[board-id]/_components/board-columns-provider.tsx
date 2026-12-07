"use client";

import { moveColumn } from "@/actions/column-actions";
import { POSITION_GAP } from "@/constants";
import { BoardColumnsContextValue, Column } from "@/types";
import { createContext, useContext, useState } from "react";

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
function computePosition(next: Column[], index: number) {
    // Index of column to the left of moved column
    const prev = next[index - 1]?.position;
    // Index of column to the right of moved column
    const after = next[index - 1]?.position;

    // There are no columns before or after the moved column
    if (prev === undefined && after === undefined) return POSITION_GAP;

    // There are no columns before the moved column
    if (prev === undefined) return after! / 2;

    // There are no columns after the moved column
    if (after === undefined) return prev + POSITION_GAP;

    // There are columns before and after the moved column
    return (prev + after) / 2;
}

export default function BoardColumnsProvider({
    initialColumns,
    children,
}: {
    initialColumns: Column[];
    children: React.ReactNode;
}) {
    const [columns, setColumns] = useState(initialColumns);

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

    return (
        <BoardColumnsContext.Provider
            value={{
                columns,
                addColumn,
                updateColumn,
                removeColumn,
                reorderColumns
            }}
        >
            {children}
        </BoardColumnsContext.Provider>
    );
}
