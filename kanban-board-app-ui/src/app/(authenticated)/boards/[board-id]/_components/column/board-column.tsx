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
        accept: ["column", "item"]
    });

    return (
        <div ref={ref} className={`board-column ${isDragging ? "opacity-60 border-none" : ""}`}>
            {/* Column Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <button
                        ref={handleRef}
                        type="button"
                        aria-label="Drag column"
                        className="cursor-grab touch-none"
                    >
                        <GripVertical size={24} />
                    </button>
                    <div
                        className={`bg-${colorMap[column.color]} h-4 w-4 rounded-full`}
                    ></div>
                    <p className="text-muted-foreground">
                        {column.name} ({column.boardTasks.length})
                    </p>
                </div>
                <ColumnOptionsDropdown column={column} />
            </div>
            {/* Task list */}
            <div className="flex flex-col items-center gap-2 mt-4 p-2">
                {column.boardTasks.map((task, taskIndex) => (
                    <BoardTaskCard key={task.id} task={task} index={taskIndex} />
                ))}
            </div>
        </div>
    );
}
