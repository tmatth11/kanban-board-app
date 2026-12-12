import { createBoardTask } from "@/actions/task-actions";
import { Button } from "@/components/ui/button";
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { BoardTaskDetails, BoardTaskState } from "@/types/board-task";
import { useBoardColumns } from "../column/board-columns-provider";

export default function AddTaskForm({
    open,
    onSuccess,
}: {
    open: boolean;
    onSuccess?: (boardTask: BoardTaskDetails) => void;
}) {
    const { columns } = useBoardColumns();
    const [state, formAction, isPending] = useActionState<
        BoardTaskState,
        FormData
    >(createBoardTask, null);

    const [wasOpen, setWasOpen] = useState(open);
    const [dismissedState, setDismissedState] = useState<BoardTaskState>(null);
    const [title, setTitle] = useState<string>("");
    const [description, setDescription] = useState<string>("");
    const [subtasks, setSubtasks] = useState<string[]>([]);
    const [columnId, setColumnId] = useState<string>(columns[0].id);

    if (open !== wasOpen) {
        setWasOpen(open);

        // Reset form state if dialog was closed
        if (!open) {
            setTitle("");
            setDescription("");
            setSubtasks([]);
            setColumnId(columns[0].id);
            setDismissedState(state);
        }
    }

    const visibleState = state === dismissedState ? null : state;

    const handledStateRef = useRef<BoardTaskState>(null);

    useEffect(() => {
        if (state?.success && state !== handledStateRef.current) {
            handledStateRef.current = state;
            onSuccess?.(state.data);
        }
    }, [state, onSuccess]);

    const handleNewSubtask = () => {
        setSubtasks((prev) => [...prev, ""]);
    };

    const handleRemoveSubtask = (indexToRemove: number) => {
        setSubtasks((prevSubtasks) =>
            prevSubtasks.filter((_, index) => index !== indexToRemove),
        );
    };

    const handleSubtaskChange = (indexToUpdate: number, value: string) => {
        setSubtasks((prevSubtasks) =>
            prevSubtasks.map((subtask, index) =>
                index === indexToUpdate ? value : subtask,
            ),
        );
    };

    if (columns.length === 0) return null;

    return (
        <DialogContent className="max-h-3/4 overflow-y-auto sm:max-w-sm">
            <DialogHeader>
                <DialogTitle>Add new task</DialogTitle>
                <DialogDescription>
                    Add a new task by filling out the form below.
                </DialogDescription>
            </DialogHeader>
            <form action={formAction}>
                {visibleState && !visibleState.success && (
                    <p className="form-error mb-2">{visibleState.message}</p>
                )}
                <FieldGroup>
                    <Field>
                        <FieldLabel htmlFor="title">
                            <span
                                className="text-destructive"
                                aria-hidden="true"
                            >
                                *
                            </span>
                            Task title
                        </FieldLabel>
                        <Input
                            id="title"
                            name="title"
                            type="text"
                            placeholder="Enter task title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                        {visibleState &&
                            !visibleState.success &&
                            visibleState.fieldErrors?.title?.[0] && (
                            <p className="form-error">
                                {visibleState.fieldErrors.title[0]}
                            </p>
                        )}
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="description">
                            Task description
                        </FieldLabel>
                        <Textarea
                            className="field-sizing-fixed min-h-0"
                            id="description"
                            name="description"
                            rows={10}
                            placeholder="Enter task description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                        <FieldDescription className="text-accent-foreground">
                            Task description is optional.
                        </FieldDescription>
                        {visibleState &&
                            !visibleState.success &&
                            visibleState.fieldErrors?.description?.[0] && (
                            <p className="form-error">
                                {visibleState.fieldErrors.description[0]}
                            </p>
                        )}
                    </Field>
                    <FieldGroup>
                        <ScrollArea
                            className={
                                "bg-card mt-2 h-70 rounded-md border p-2"
                            }
                        >
                            {subtasks.length == 0 ? (
                                <p className="text-sm">No subtasks yet.</p>
                            ) : (
                                subtasks.map((subtask, index) => {
                                    const subtaskError =
                                        visibleState?.success === false
                                            ? visibleState.fieldErrors?.[
                                                `subtask-${index}`
                                            ]?.[0]
                                            : undefined;

                                    console.log("subtaskError =", subtaskError);

                                    return (
                                        <div
                                            key={index}
                                            className="mt-2 flex items-center gap-2"
                                        >
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                onClick={() =>
                                                    handleRemoveSubtask(index)
                                                }
                                            >
                                                <X className="text-muted-foreground h-3.5 w-3.5" />
                                            </Button>
                                            <Input
                                                name="subtasks"
                                                id={`subtask-${index}`}
                                                value={subtask}
                                                maxLength={75}
                                                aria-invalid={Boolean(
                                                    subtaskError,
                                                )}
                                                onChange={(e) =>
                                                    handleSubtaskChange(
                                                        index,
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                            />
                                            {subtaskError && (
                                                <p className="form-error">
                                                    {subtaskError}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </ScrollArea>
                    </FieldGroup>
                    <Field>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isPending}
                            onClick={handleNewSubtask}
                        >
                            Add new subtask
                        </Button>
                    </Field>
                    <Field className="mb-4">
                        <FieldLabel htmlFor="column-id">
                            <span
                                className="text-destructive"
                                aria-hidden="true"
                            >
                                *
                            </span>
                            Column
                        </FieldLabel>
                        <Select
                            name="column-id"
                            id="column-id"
                            items={columns.map((column) => ({
                                label: column.name,
                                value: column.id,
                            }))}
                            value={columnId}
                            onValueChange={(value) => {
                                if (value !== null) {
                                    setColumnId(value);
                                }
                            }}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Columns</SelectLabel>
                                    {columns.map((column) => (
                                        <SelectItem
                                            className="cursor-pointer"
                                            key={column.id}
                                            value={column.id}
                                        >
                                            {column.name}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                        {visibleState &&
                            !visibleState.success &&
                            visibleState.fieldErrors?.columnId?.[0] && (
                            <p className="form-error">
                                {visibleState.fieldErrors.columnId[0]}
                            </p>
                        )}
                    </Field>
                </FieldGroup>
                <DialogFooter>
                    <DialogClose
                        render={<Button variant="outline">Cancel</Button>}
                    />
                    <Button
                        type="submit"
                        disabled={
                            title === "" ||
                            subtasks.some((subtask) => subtask.trim() === "") ||
                            isPending
                        }
                    >
                        {isPending ? "Submitting..." : "Submit"}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    );
}
