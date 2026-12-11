import { editBoardTaskDescription } from "@/actions/task-actions";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BoardTaskDetails, BoardTaskState } from "@/types/board-task";
import { useActionState, useEffect, useRef, useState } from "react";

export default function DescriptionForm({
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
    >(editBoardTaskDescription, null);
    
    const [description, setDescription] = useState<string>(task.description ? task.description : "");
    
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
                    <Textarea
                        id="description"
                        name="description"
                        value={description}
                        placeholder="Enter task description"
                        onChange={(e) => setDescription(e.target.value)}
                        required
                    />
                    {state &&
                        !state.success &&
                        state.fieldErrors?.description?.[0] && (
                        <p className="form-error">
                            {state.fieldErrors.description[0]}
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
                        disabled={description === "" || isPending}
                    >
                        {isPending ? "Submitting..." : "Submit"}
                    </Button>
                </div>
            </FieldGroup>
        </form>
    );
}
