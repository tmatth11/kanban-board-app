import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Subtask } from "@/types";
import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import SubtaskForm from "./_components/subtask-form";

export default function SubtaskItem({
    subtask,
    index,
    onToggle,
    onDelete,
    onEdited,
}: {
    subtask: Subtask;
    index: number;
    onToggle: () => void;
    onDelete: () => void;
    onEdited: (updated: Subtask) => void;
}) {
    const [editing, setEditing] = useState(false);
    const { ref, handleRef, isDragging } = useSortable({
        id: subtask.id,
        index,
    });

    return (
        <li
            ref={ref}
            className={`bg-muted flex items-center gap-2 rounded-md p-2 ${isDragging ? "opacity-60" : ""}`}
        >
            <button
                ref={handleRef}
                type="button"
                aria-label="Move subtask"
                className="cursor-grab touch-none"
            >
                <GripVertical size={16} />
            </button>
            {editing ? (
                <div className="flex-1">
                    <SubtaskForm
                        subtask={subtask}
                        onSuccess={(updated) => {
                            onEdited(updated);
                            setEditing(false);
                        }}
                        onCancel={() => setEditing(false)}
                    />
                </div>
            ) : (
                <>
                    <Checkbox
                        className="cursor-pointer"
                        checked={subtask.isCompleted}
                        onCheckedChange={onToggle}
                        aria-label={`Mark "${subtask.name}" as ${subtask.isCompleted ? "not " : ""}completed`}
                    />
                    <span
                        className={`flex-1 wrap-anywhere ${subtask.isCompleted ? "text-muted-foreground line-through" : ""}`}
                    >
                        {subtask.name}
                    </span>
                    <Button
                        variant="default"
                        size="icon"
                        aria-label="Edit subtask"
                        title="Edit subtask"
                        onClick={() => setEditing(true)}
                    >
                        <Pencil />
                    </Button>
                    <Button
                        variant="destructive"
                        size="icon"
                        aria-label="Delete subtask"
                        title="Delete subtask"
                        onClick={onDelete}
                    >
                        <Trash2 />
                    </Button>
                </>
            )}
        </li>
    );
}
