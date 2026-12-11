import { editBoardTaskTitle } from "@/actions/task-actions";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { BoardTaskDetails, BoardTaskState } from "@/types/board-task";
import { useActionState, useEffect, useRef, useState } from "react";

export default function TitleForm({
    task,
    onSuccess,
    onCancel
}: {
    task: BoardTaskDetails;
    onSuccess: (task: BoardTaskDetails) => void;
    onCancel: () => void;
}) {
    const [state, formAction, isPending] = useActionState<
        BoardTaskState,
        FormData
    >(editBoardTaskTitle, null);
    
    const [title, setTitle] = useState<string>(task.title);
    
    const handledRef = useRef<BoardTaskState>(null);

    useEffect(() => {
        if (state?.success) {
            handledRef.current = state;
            onSuccess?.(state.data);
        }
    }, [state, onSuccess]);

    return (
        <form 
            className="mt-4"
            action={formAction}>
            <Input type="hidden" name="board-task-id" value={task.id} />
            <FieldGroup>
                <Field>
                    <Input
                        id="title"
                        name="title"
                        type="text"
                        value={title}
                        placeholder="Enter task title"
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                    {state &&
                        !state.success &&
                        state.fieldErrors?.title?.[0] && (
                        <p className="form-error">
                            {state.fieldErrors.title[0]}
                        </p>
                    )}
                </Field>
                <div
                    className="flex flex-row items-center gap-2"    
                >   
                    <Button
                        variant="secondary"
                        type="button"
                        className="w-fit"
                        onClick={onCancel}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        className="w-fit"
                        disabled={title === "" || isPending}
                    >
                        {isPending ? "Submitting..." : "Submit"}
                    </Button>
                </div>
            </FieldGroup>
        </form>
    );
}
