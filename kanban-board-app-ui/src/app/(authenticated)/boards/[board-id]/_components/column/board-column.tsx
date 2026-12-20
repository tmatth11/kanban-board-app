import { colorMap } from "@/constants";
import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical } from "lucide-react";
import { Column } from "@/types/column";
import ColumnOptionsDropdown from "./column-options-dropdown";
import BoardTaskCard from "../board-task/board-task-card";

export default function BoardColumn({
    column,
    index,
}: {
    column: Column;
    index: number;
}) {
    const { ref, handleRef, isDragging } = useSortable({
        id: column.id,
        index,
        type: "column",
        accept: ["column", "item"],
    });

    return (
        <div
            ref={ref}
            className={`board-column ${isDragging ? "border-none opacity-60" : ""}`}
        >
            {/* Column Header */}
            <div className="flex items-center gap-2">
                <button
                    ref={handleRef}
                    type="button"
                    aria-label="Drag column"
                    className="flex min-w-0 flex-1 cursor-grab touch-none items-center gap-2 text-left"
                >
                    <GripVertical size={24} className="shrink-0" />
                    <div
                        className={`bg-${colorMap[column.color]} h-4 w-4 shrink-0 rounded-full`}
                    ></div>
                    <p className="text-muted-foreground truncate">
                        {column.name} ({column.boardTasks.length})
                    </p>
                </button>
                <ColumnOptionsDropdown column={column} />
            </div>
            {/* Task list */}
            <div className="mt-4 flex flex-col items-center gap-2 p-2">
                {column.boardTasks.map((task, taskIndex) => (
                    <BoardTaskCard
                        key={task.id}
                        task={task}
                        index={taskIndex}
                    />
                ))}
            </div>
        </div>
    );
}
