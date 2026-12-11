"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical } from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import ColumnForm from "./column-form";
import DeleteColumnOption from "./delete-column-option";
import { useBoardColumns } from "./board-columns-provider";
import { Column } from "@/types/column";

export default function ColumnOptionsDropdown({ column }: { column: Column }) {
    const [editOpen, setEditOpen] = useState(false);
    const { updateColumn } = useBoardColumns();

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            variant="outline"
                            size="icon-sm"
                            aria-label="Column options"
                        />
                    }
                >
                    <EllipsisVertical aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Column options</DropdownMenuLabel>
                        <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => setEditOpen(true)}
                        >
                            Edit column
                        </DropdownMenuItem>
                        <DeleteColumnOption columnId={column.id} />
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <ColumnForm
                    open={editOpen}
                    column={column}
                    onSuccess={(updated) => {
                        updateColumn(updated);
                        setEditOpen(false);
                    }}
                />
            </Dialog>
        </>
    );
}
