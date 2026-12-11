"use client";

import { createBoard, editBoard } from "@/actions/board-actions";
import { Button } from "@/components/ui/button";
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BoardState, BoardSummary } from "@/types/board";
import { useActionState, useState } from "react";

export default function BoardForm({ board }: { board?: BoardSummary }) {
    const [name, setName] = useState<string>(board?.name ?? "");
    const [description, setDescription] = useState<string>(
        board?.description ?? "",
    );

    const isEditMode = Boolean(board);
    const actionToUse = isEditMode ? editBoard : createBoard;
    const [state, formAction, isPending] = useActionState<BoardState, FormData>(
        actionToUse,
        null,
    );

    return (
        <form action={formAction} className="mt-4 w-full max-w-md">
            {state && !state.success && (
                <p className="form-error mb-2">{state.message}</p>
            )}
            {board && <Input type="hidden" name="board-id" value={board.id} />}
            <FieldGroup>
                <Field>
                    <FieldLabel htmlFor="name">
                        <span className="text-destructive" aria-hidden="true">
                            *
                        </span>
                        Board name
                    </FieldLabel>
                    <Input
                        id="name"
                        name="name"
                        type="text"
                        value={name}
                        placeholder="Enter board name"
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
                <Field>
                    <FieldLabel htmlFor="description">
                        Board description
                    </FieldLabel>
                    <Textarea
                        id="description"
                        name="description"
                        value={description}
                        placeholder="Enter board description"
                        onChange={(e) => setDescription(e.target.value)}
                    />
                    <FieldDescription className="text-accent-foreground">
                        Board description is optional.
                    </FieldDescription>
                    {state &&
                        !state.success &&
                        state.fieldErrors?.description?.[0] && (
                        <p className="form-error">
                            {state.fieldErrors.description[0]}
                        </p>
                    )}
                </Field>
                <Field>
                    <Button type="submit" disabled={name === "" || isPending}>
                        {isPending ? "Submitting..." : "Submit"}
                    </Button>
                </Field>
            </FieldGroup>
        </form>
    );
}
