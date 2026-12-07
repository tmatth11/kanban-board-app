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
import { Color, Column, ColumnState } from "@/types";
import { useActionState, useState } from "react";

export default function ColumnForm({
    column,
    open,
    onSuccess,
}: {
    column?: Column;
    open: boolean;
    onSuccess?: () => void;
}) {
    const [name, setName] = useState<string>(column?.name ?? "");
    const [color, setColor] = useState<Color>(column?.color ?? Color.Gray);
    const [wasOpen, setWasOpen] = useState(open);

    // Reset the form whenever the dialog goes from open to closed
    if (open !== wasOpen) {
        setWasOpen(open);
        if (!open) {
            setName(column?.name ?? "");
            setColor(column?.color ?? Color.Gray);
        }
    }

    const isEditMode = Boolean(column);
    const actionToUse = isEditMode ? editColumn : createColumn;
    const [state, formAction, isPending] = useActionState<
        ColumnState,
        FormData
    >(actionToUse, null);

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
                {state && !state.success && (
                    <p className="form-error mb-2">{state.message}</p>
                )}
                {column && (
                    <Input type="hidden" name="column-id" value={column.id} />
                )}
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
                        {state &&
                            !state.success &&
                            state.fieldErrors?.name?.[0] && (
                            <p className="form-error">
                                {state.fieldErrors.name[0]}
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
                            defaultValue={column?.color ?? Color.Gray}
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
                        {state &&
                            !state.success &&
                            state.fieldErrors?.color?.[0] && (
                            <p className="form-error">
                                {state.fieldErrors.color[0]}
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
