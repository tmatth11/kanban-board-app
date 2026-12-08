import { BoardTasks } from "@/types";
import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical } from "lucide-react";

export default function BoardTaskCard({
    task,
    index,
}: {
    task: BoardTasks;
    index: number;
}) {
    const { ref, handleRef, isDragging } = useSortable({
        id: task.id,
        index,
        group: task.columnId,
        type: "item",
        accept: "item",
    });

    return (
        <div
            ref={ref}
            className={`bg-muted flex md:w-1/2 w-full flex-col gap-2 rounded-md p-2 break-all ${isDragging ? "opacity-60" : ""}`}
        >
            <button
                ref={handleRef}
                type="button"
                aria-label="Drag task"
                className="cursor-grab touch-none"
            >
                <GripVertical size={16} />
            </button>
            <div className="cursor-pointer">
                <p className="font-medium">{task.title}</p>
                <p className="text-muted-foreground text-sm">
                    {task.completedSubtasksCount} of {task.totalSubtasksCount}{" "}
                    subtasks
                </p>
            </div>
        </div>
    );
}
