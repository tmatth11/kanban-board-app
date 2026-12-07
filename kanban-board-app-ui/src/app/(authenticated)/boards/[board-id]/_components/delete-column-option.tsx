"use client";

import { deleteColumn } from "@/actions/column-actions";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useParams } from "next/navigation";
import { useTransition } from "react";
import { useBoardColumns } from "./board-columns-provider";

export default function LogOutOption({ columnId }: { columnId: string }) {
    const [isPending, startTransition] = useTransition();
    const { removeColumn } = useBoardColumns();

    const params = useParams<{ "board-id": string }>();
    const boardId = params["board-id"];

    const handleLogout = () => {
        startTransition(async () => {
            const result = await deleteColumn(columnId, boardId);

            if (result.success) removeColumn(columnId);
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
