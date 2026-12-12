import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical } from "lucide-react";
import { useState } from "react";
import { deleteBoardTask } from "@/actions/task-actions";
import { BoardTasks } from "@/types/board-task";
import { useBoardColumns } from "../column/board-columns-provider";
import TaskDetailsDialog from "./task-details-dialog";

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

    const [open, setOpen] = useState(false);
    const { removeTask } = useBoardColumns();

    const handleDelete = async () => {
        const result = await deleteBoardTask(task.id);
        if (result.success) {
            setOpen(false);
            removeTask(task.id);
        }
    };

    return (
        <div
            ref={ref}
            className={`bg-muted flex w-full flex-col gap-2 rounded-md p-2 break-all lg:w-5/6 ${isDragging ? "opacity-60" : ""}`}
        >
            <button
                ref={handleRef}
                type="button"
                aria-label="Drag task"
                className="cursor-grab touch-none"
            >
                <GripVertical size={16} />
            </button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger className="flex w-full cursor-pointer flex-col items-start break-all">
                    <p className="font-medium">{task.title}</p>
                    {task.totalSubtasksCount > 0 && (
                        <p className="text-muted-foreground text-sm">
                            {task.completedSubtasksCount} of{" "}
                            {task.totalSubtasksCount} subtasks
                        </p>
                    )}
                </DialogTrigger>
                <DialogContent className="max-h-3/4 overflow-y-auto sm:max-w-sm">
                    <TaskDetailsDialog
                        open={open}
                        onDelete={handleDelete}
                        taskId={task.id}
                    />
                </DialogContent>
            </Dialog>
        </div>
    );
}
