import { createSubtask, editSubtask } from "@/actions/subtask-actions";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Subtask, SubtaskState } from "@/types/subtask";
import { useActionState, useEffect, useRef, useState } from "react";

export default function SubtaskForm({
    subtask,
    taskId,
    onSuccess,
    onCancel,
}: {
    subtask?: Subtask;
    taskId?: string;
    onSuccess: (subtask: Subtask) => void;
    onCancel: () => void;
}) {
    const [state, formAction, isPending] = useActionState<
        SubtaskState,
        FormData
    >(subtask ? editSubtask : createSubtask, null);

    const [name, setName] = useState(subtask?.name ?? "");
    const handledRef = useRef<SubtaskState>(null);

    useEffect(() => {
        if (state?.success && state !== handledRef.current) {
            handledRef.current = state;
            onSuccess(state.data);
        }
    }, [state, onSuccess]);

    return (
        <form action={formAction}>
            {subtask && (
                <Input type="hidden" name="subtask-id" value={subtask.id} />
            )}
            {!subtask && taskId && (
                <Input type="hidden" name="task-id" value={taskId} />
            )}
            <FieldGroup>
                <Field>
                    <FieldLabel htmlFor="name">
                        <span className="text-destructive" aria-hidden="true">
                            *
                        </span>
                        Subtask name
                    </FieldLabel>
                    <Input
                        id="name"
                        name="name"
                        type="text"
                        value={name}
                        placeholder="Enter subtask name"
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    {state &&
                        !state.success &&
                        state.fieldErrors?.name?.[0] && (
                        <p className="form-error">
                            {state.fieldErrors.name[0]}
                        </p>
                    )}
                </Field>
                <div
                    className="flex flex-row items-center gap-2"    
                >   
                    <Button
                        variant="outline"
                        type="button"
                        className="w-fit"
                        onClick={onCancel}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        className="w-fit"
                        disabled={name === "" || isPending}
                    >
                        {isPending ? "Submitting..." : "Submit"}
                    </Button>
                </div>
            </FieldGroup>
        </form>
    );
}
