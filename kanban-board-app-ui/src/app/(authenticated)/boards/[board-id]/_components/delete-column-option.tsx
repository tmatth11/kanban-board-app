"use client";

import { deleteColumn } from "@/actions/column-actions";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useParams } from "next/navigation";
import { useTransition } from "react";

export default function LogOutOption({ columnId }: { columnId: string }) {
    const [isPending, startTransition] = useTransition();

    const params = useParams<{ "board-id": string }>();
    const boardId = params["board-id"];

    const handleLogout = () => {
        startTransition(async () => {
            await deleteColumn(columnId, boardId);
        });
    };

    return (
        <DropdownMenuItem
            onClick={handleLogout}
            disabled={isPending}
            className={"cursor-pointer"}
        >
            {isPending ? "Deleting column..." : "Delete column"}
        </DropdownMenuItem>
    );
}
