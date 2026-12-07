"use client";

import BoardColumn from "./board-column";
import { NewColumnDialog } from "./new-column-dialog";
import { useBoardColumns } from "./board-columns-provider";
import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";

export default function ColumnContainer() {
    const { columns, reorderColumns } = useBoardColumns();

    return (
        <div className="bg-card h-[calc(100svh-10rem)] w-full overflow-auto">
            <DragDropProvider
                onDragEnd={(event) => {
                    if (event.canceled) return;

                    const movedId = event.operation.source?.id;
                    if (movedId === undefined) return;

                    const next = move(columns, event);
                    const from = columns.findIndex((c) => c.id === movedId);
                    const to = next.findIndex((c) => c.id === movedId);

                    if (from === to) return;

                    reorderColumns(next, String(movedId));
                }}
            >
                <div className="flex w-full min-h-full flex-col md:w-max md:min-w-full md:flex-row">
                    {columns.map((column, index) => (
                        <BoardColumn key={column.id} column={column} index={index} />
                    ))}
                    <NewColumnDialog />
                </div>
            </DragDropProvider>
        </div>
    );
}
