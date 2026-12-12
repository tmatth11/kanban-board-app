"use client";

import BoardColumn from "./board-column";
import { useBoardColumns } from "./board-columns-provider";
import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";
import { useRef } from "react";
import { Column } from "@/types/column";
import { NewColumnDialog } from "./new-column-dialog";

export default function ColumnContainer() {
    const { columns, setColumns, reorderColumns, commitTaskMove } =
        useBoardColumns();
    const snapshot = useRef<Column[]>(columns);

    return (
        <div className="bg-card h-[calc(100svh-10rem)] w-full overflow-auto">
            <DragDropProvider
                onDragStart={() => {
                    snapshot.current = columns;
                }}
                onDragOver={(event) => {
                    if (event.operation.source?.type !== "item") return;

                    setColumns((cols) => {
                        // Pair board tasks with column ID
                        const grouped = Object.fromEntries(
                            cols.map((c) => [c.id, c.boardTasks]),
                        );

                        // Move board task
                        const next = move(grouped, event);

                        // Return columns with updated board tasks
                        return cols.map((c) => ({
                            ...c,
                            boardTasks: next[c.id].map((t) => ({
                                ...t,
                                columnId: c.id,
                            })),
                        }));
                    });
                }}
                onDragEnd={(event) => {
                    const source = event.operation.source;
                    if (!source) return;

                    // Drag event was cancelled
                    if (event.canceled) {
                        // Reset columns to original state
                        setColumns(snapshot.current);
                        return;
                    }

                    // Task has been moved
                    if (source.type === "item") {
                        commitTaskMove(String(source.id), snapshot.current);
                        return;
                    }

                    // Grab new columns array
                    const next = move(columns, event);

                    // Find starting column index
                    const from = columns.findIndex((c) => c.id === source.id);

                    // Find ending column index
                    const to = next.findIndex((c) => c.id === source.id);

                    // Exit early if both indexes are the same
                    if (from === to) return;

                    // Update column and board task positions in state
                    reorderColumns(next, String(source.id));
                }}
            >
                <div className="flex min-h-full w-full flex-col md:flex-row">
                    {columns.map((column, index) => (
                        <BoardColumn
                            key={column.id}
                            column={column}
                            index={index}
                        />
                    ))}
                    <NewColumnDialog />
                </div>
            </DragDropProvider>
        </div>
    );
}
