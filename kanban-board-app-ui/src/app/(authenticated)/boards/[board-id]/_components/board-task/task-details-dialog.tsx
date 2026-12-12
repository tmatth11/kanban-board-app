import {
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useBoardColumns } from "../column/board-columns-provider";
import { useEffect, useState } from "react";
import { getBoardTask } from "@/actions/task-actions";
import { Button } from "@/components/ui/button";
import TitleForm from "./title-form";
import DescriptionForm from "./description-form";
import SubtaskList from "../subtask/subtask-list";
import { BoardTaskDetails } from "@/types/board-task";
import { Subtask } from "@/types/subtask";

export default function TaskDetailsDialog({
    open,
    onDelete,
    taskId,
}: {
    open: boolean;
    onDelete: () => void;
    taskId: string;
}) {
    const { updateTask } = useBoardColumns();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [task, setTask] = useState<BoardTaskDetails | null>(null);
    const [titleFormOpen, setTitleFormOpen] = useState<boolean>(false);
    const [descriptionFormOpen, setDescriptionFormOpen] =
        useState<boolean>(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        if (!open) return;
        let cancelled = false;

        async function fetchBoardTask() {
            const result = await getBoardTask(taskId);
            if (cancelled) return;

            if (result.success) {
                setTask(result.data);
                setErrorMessage(null);
            } else {
                setErrorMessage(result.message);
            }
        }

        fetchBoardTask();

        return () => {
            cancelled = true;
        };
    }, [open, taskId]);

    if (errorMessage) return <p className="form-error">{errorMessage}</p>;

    if (!task) {
        return <p className="text-center">Loading...</p>;
    }

    const applySubtasks = (next: Subtask[]) => {
        setTask({ ...task, subtasks: next });
        updateTask(taskId, {
            completedSubtasksCount: next.filter((s) => s.isCompleted).length,
            totalSubtasksCount: next.length,
        });
    };

    return (
        <>
            <DialogHeader>
                <div className="flex flex-col gap-2 p-2">
                    {titleFormOpen ? (
                        <TitleForm
                            task={task}
                            onSuccess={(updated) => {
                                setTask(updated);
                                updateTask(taskId, { title: updated.title });
                                setTitleFormOpen(false);
                            }}
                            onCancel={() => setTitleFormOpen(false)}
                        />
                    ) : (
                        <>
                            <DialogTitle
                                className="break-all"
                            >{task.title}</DialogTitle>
                            <Button
                                className="w-fit"
                                variant="secondary"
                                onClick={() => setTitleFormOpen(true)}
                            >
                                Edit title
                            </Button>
                        </>
                    )}
                </div>
                <div className="flex flex-col gap-2 p-2">
                    {descriptionFormOpen ? (
                        <DescriptionForm
                            task={task}
                            onSuccess={(updated) => {
                                setTask(updated);
                                setDescriptionFormOpen(false);
                            }}
                            onCancel={() => setDescriptionFormOpen(false)}
                        />
                    ) : (
                        <>
                            <DialogDescription
                                className="break-all"
                            >
                                {task.description}
                            </DialogDescription>
                            <Button
                                className="w-fit"
                                variant="secondary"
                                onClick={() => setDescriptionFormOpen(true)}
                            >
                                Edit description
                            </Button>
                        </>
                    )}
                </div>
            </DialogHeader>
            <SubtaskList
                taskId={task.id}
                subtasks={task.subtasks}
                onChange={applySubtasks}
            />
            <DialogFooter className="flex justify-start">
                <Button
                    variant="destructive"
                    disabled={isDeleting}
                    onClick={() => {
                        setIsDeleting(true);
                        onDelete();
                        setIsDeleting(false);
                    }}
                >
                    {isDeleting ? "Deleting task..." : "Delete task"}
                </Button>
            </DialogFooter>
        </>
    );
}
