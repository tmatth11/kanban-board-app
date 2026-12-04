"use client";

import deleteBoard from "@/actions/board-actions";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useState } from "react";

export default function DeleteBoardButton({ boardId, onDelete }: {
    boardId: string;
    onDelete: (id: string) => void;
}) {
    const [isPending, setIsPending] = useState(false);

    const handleDelete = async () => {
        setIsPending(true);
        const result = await deleteBoard(boardId);

        if (result.success) {
            onDelete(boardId);
        }
        setIsPending(false);
    };

    return (
        <DropdownMenuItem
            className={"cursor-pointer"}
            onClick={handleDelete}
            disabled={isPending}
        >
            {isPending ? "Deleting..." : "Delete"}
        </DropdownMenuItem>
    );
}
