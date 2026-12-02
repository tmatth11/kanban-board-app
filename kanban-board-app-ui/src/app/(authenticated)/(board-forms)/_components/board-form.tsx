"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BoardSummary } from "@/types";
import { useState } from "react";

export default function BoardForm({
    board,
}: {
    board?: BoardSummary;
}) {
    const [name, setName] = useState<string>(board?.name ?? "");
    const [description, setDescription] = useState<string>(
        board?.description ?? "",
    );

    return (
        <form className="mt-4 w-full max-w-md">
            {board && (
                <Input type="hidden" name="board-id" value={board.id} />
            )}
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
                </Field>
                <Field>
                    <Button
                        type="submit"
                        disabled={
                            name === ""
                        }
                    >
                        Submit
                    </Button>
                </Field>
            </FieldGroup>
        </form>
    );
}