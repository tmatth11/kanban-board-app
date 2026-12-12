"use client";

import { createColumn, editColumn } from "@/actions/column-actions";
import { Button } from "@/components/ui/button";
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { colorMap } from "@/constants";
import { Color, Column, ColumnState } from "@/types/column";
import { useParams } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";

export default function ColumnForm({
    column,
    open,
    onSuccess,
}: {
    column?: Column;
    open: boolean;
    onSuccess?: (column: Column) => void;
}) {
    const isEditMode = Boolean(column);
    const actionToUse = isEditMode ? editColumn : createColumn;
    const [state, formAction, isPending] = useActionState<
        ColumnState,
        FormData
    >(actionToUse, null);

    const [name, setName] = useState<string>(column?.name ?? "");
    const [color, setColor] = useState<Color>(column?.color ?? Color.Gray);
    const [wasOpen, setWasOpen] = useState(open);
    const [dismissedState, setDismissedState] = useState<ColumnState>(null);

    // Reset column form state if dialog was closed
    if (open !== wasOpen) {
        setWasOpen(open);
        if (!open) {
            setName(column?.name ?? "");
            setColor(column?.color ?? Color.Gray);
            setDismissedState(state);
        }
    }

    // Ensure that state is reset after dialog has been closed
    const visibleState = state === dismissedState ? null : state;

    const handledStateRef = useRef<ColumnState>(null);

    useEffect(() => {
        if (state?.success && state !== handledStateRef.current) {
            handledStateRef.current = state;
            onSuccess?.(state.data);
        }
    }, [state, onSuccess]);

    const params = useParams<{ "board-id": string }>();
    const boardId = params["board-id"];

    return (
        <DialogContent className="sm:max-w-sm">
            <DialogHeader>
                <DialogTitle>{column ? "Edit" : "Add"} column</DialogTitle>
                <DialogDescription>
                    {column ? "Edit your" : "Add a"} column by filling out the
                    form below.
                </DialogDescription>
            </DialogHeader>
            <form action={formAction}>
                {visibleState && !visibleState.success && (
                    <p className="form-error mb-2">{visibleState.message}</p>
                )}
                {column && (
                    <Input type="hidden" name="column-id" value={column.id} />
                )}
                {!isEditMode && <Input type="hidden" name="board-id" value={boardId} />}
                <FieldGroup>
                    <Field>
                        <FieldLabel htmlFor="name">
                            <span
                                className="text-destructive"
                                aria-hidden="true"
                            >
                                *
                            </span>
                            Column name
                        </FieldLabel>
                        <Input
                            id="name"
                            name="name"
                            type="text"
                            value={name}
                            placeholder="Enter column name"
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                        {visibleState &&
                            !visibleState.success &&
                            visibleState.fieldErrors?.name?.[0] && (
                            <p className="form-error">
                                {visibleState.fieldErrors.name[0]}
                            </p>
                        )}
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="color">
                            Column label color
                        </FieldLabel>
                        <RadioGroup
                            className="flex justify-center gap-2 pb-4"
                            name="color"
                            value={color}
                            onValueChange={(value) => setColor(value as Color)}
                            required
                        >
                            {(
                                Object.entries(colorMap) as [Color, string][]
                            ).map(([color, bgClass]) => (
                                <RadioGroupItem
                                    key={color}
                                    value={color}
                                    id={color}
                                    className={`border-4 border-${bgClass} focus-visible:border-${bgClass} data-checked:border-${bgClass} cursor-pointer`}
                                />
                            ))}
                        </RadioGroup>
                        {visibleState &&
                            !visibleState.success &&
                            visibleState.fieldErrors?.color?.[0] && (
                            <p className="form-error">
                                {visibleState.fieldErrors.color[0]}
                            </p>
                        )}
                    </Field>
                </FieldGroup>
                <DialogFooter>
                    <DialogClose
                        render={<Button variant="outline">Cancel</Button>}
                    />
                    <Button type="submit" disabled={name === "" || isPending}>
                        {isPending ? "Submitting..." : "Submit"}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    );
}
