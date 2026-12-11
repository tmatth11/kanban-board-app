import {
    deleteSubtask,
    moveSubtask,
    toggleSubtask,
} from "@/actions/subtask-actions";
import { computePosition } from "@/lib/helpers";
import { move } from "@dnd-kit/helpers";
import { DragDropProvider } from "@dnd-kit/react";
import { useState } from "react";
import SubtaskItem from "./subtask-item";
import SubtaskForm from "./subtask-form";
import { Button } from "@/components/ui/button";
import { Subtask } from "@/types/subtask";

export default function SubtaskList({
    taskId,
    subtasks,
    onChange,
}: {
    taskId: string;
    subtasks: Subtask[];
    onChange: (next: Subtask[]) => void;
}) {
    const [addOpen, setAddOpen] = useState<boolean>(false);

    const handleToggle = async (subtask: Subtask) => {
        const previous = subtasks;
        onChange(
            subtasks.map((s) =>
                s.id === subtask.id ? { ...s, isCompleted: !s.isCompleted } : s,
            ),
        );

        const result = await toggleSubtask(subtask.id);

        if (!result.success) {
            onChange(previous);
        }
    };

    const handleDelete = async (subtask: Subtask) => {
        const result = await deleteSubtask(subtask.id);

        if (result.success) {
            onChange(subtasks.filter((s) => s.id !== subtask.id));
        }
    };

    const handleEdited = async (updated: Subtask) => {
        onChange(
            subtasks.map((s) =>
                s.id === updated.id ? { ...s, name: updated.name } : s,
            ),
        );
    };

    return (
        <div className="flex flex-col gap-2 p-2">
            <p className="text-sm font-medium">
                Subtasks ({subtasks.filter((s) => s.isCompleted).length} of{" "}
                {subtasks.length})
            </p>
            <DragDropProvider
                onDragEnd={async (event) => {
                    if (event.canceled) return;

                    const movedId = event.operation.source?.id;
                    if (movedId === undefined) return;

                    const next = move(subtasks, event);
                    const from = subtasks.findIndex((s) => s.id === movedId);
                    const to = next.findIndex((s) => s.id === movedId);
                    if (from === to) return;

                    const previous = subtasks;
                    const newPosition = computePosition(next, to);

                    onChange(
                        next.map((s) =>
                            s.id === movedId
                                ? { ...s, position: newPosition }
                                : s,
                        ),
                    );

                    const result = await moveSubtask(
                        String(movedId),
                        newPosition,
                    );

                    if (!result.success) {
                        onChange(previous);
                    }
                }}
            >
                {subtasks.length == 0 ? (
                    <p className="text-center">
                        There are no subtasks to display.
                    </p>
                ) : (
                    <ul className="flex flex-col gap-1">
                        {subtasks.map((subtask, index) => (
                            <SubtaskItem
                                key={subtask.id}
                                subtask={subtask}
                                index={index}
                                onToggle={() => handleToggle(subtask)}
                                onDelete={() => handleDelete(subtask)}
                                onEdited={handleEdited}
                            />
                        ))}
                    </ul>
                )}
            </DragDropProvider>
            {addOpen ? (
                <SubtaskForm
                    taskId={taskId}
                    onSuccess={(created) => {
                        onChange([...subtasks, created]);
                        setAddOpen(false);
                    }}
                    onCancel={() => setAddOpen(false)}
                />
            ) : (
                <Button
                    className="mx-auto w-fit"
                    variant="secondary"
                    onClick={() => setAddOpen(true)}
                >
                    Add subtask
                </Button>
            )}
        </div>
    );
}
