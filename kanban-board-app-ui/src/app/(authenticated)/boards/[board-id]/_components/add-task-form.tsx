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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { BoardTaskDetails, BoardTaskState } from "@/types";
import { X } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { useBoardColumns } from "./board-columns-provider";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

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
    const [newSubtask, setNewSubtask] = useState<string>("");
    const [subtasks, setSubtasks] = useState<string[]>([]);
    const [columnId, setColumnId] = useState<string>(columns[0].id);

    if (open !== wasOpen) {
        setWasOpen(open);
        if (!open) {
            setTitle("");
            setDescription("");
            setSubtasks([]);
            setNewSubtask("");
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
        const formattedSubtask = newSubtask.trim();

        if (!formattedSubtask) {
            setNewSubtask("");

            return;
        }

        setSubtasks((prev) => [...prev, newSubtask]);
        setNewSubtask("");
    };

    const handleEnterSubtask = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleNewSubtask();
        }
    };

    const handleRemoveSubtask = (updatedSubtasks: string[]) => {
        setSubtasks(updatedSubtasks);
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
                            required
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
                    <Field>
                        <FieldLabel htmlFor="new-subtask">
                            New subtask
                        </FieldLabel>
                        <Input
                            id="new-subtask"
                            name="new-subtask"
                            type="text"
                            value={newSubtask}
                            placeholder="Enter new subtask"
                            onChange={(e) => setNewSubtask(e.target.value)}
                            onKeyDown={handleEnterSubtask}
                        />
                        <FieldDescription className="text-accent-foreground">
                            Subtasks are optional.
                        </FieldDescription>
                        {visibleState &&
                            !visibleState.success &&
                            visibleState.fieldErrors?.subtasks?.[0] && (
                            <p className="form-error">
                                {visibleState.fieldErrors.subtasks[0]}
                            </p>
                        )}
                    </Field>
                    <Field>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={newSubtask === "" || isPending}
                            onClick={handleNewSubtask}
                        >
                            Add new tag
                        </Button>
                        <ScrollArea
                            className={
                                "bg-card mt-2 h-70 rounded-md border p-2"
                            }
                        >
                            {subtasks.length === 0 ? (
                                <p className="text-sm">
                                    No subtasks added yet.
                                </p>
                            ) : (
                                <ToggleGroup
                                    className="flex w-full flex-col items-start gap-2 p-2"
                                    multiple
                                    value={subtasks}
                                    onValueChange={handleRemoveSubtask}
                                >
                                    {subtasks.map((subtask, index) => (
                                        <ToggleGroupItem
                                            key={index}
                                            value={subtask}
                                            aria-label={`Remove ${subtask} subtask`}
                                            className="flex h-auto min-h-9 w-full min-w-0 items-center justify-start gap-2 py-1.5 text-left whitespace-normal"
                                        >
                                            <Input
                                                type="hidden"
                                                name="subtasks"
                                                value={subtask}
                                            />
                                            <X className="text-muted-foreground h-3.5 w-3.5" />
                                            <span className="min-w-0 break-all">
                                                {subtask}
                                            </span>
                                        </ToggleGroupItem>
                                    ))}
                                </ToggleGroup>
                            )}
                        </ScrollArea>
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
                    <Button type="submit" disabled={title === "" || isPending}>
                        {isPending ? "Submitting..." : "Submit"}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    );
}
