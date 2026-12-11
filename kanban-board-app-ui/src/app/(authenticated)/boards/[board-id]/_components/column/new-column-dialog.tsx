"use client";

import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { useBoardColumns } from "./board-columns-provider";
import ColumnForm from "./column-form";

export function NewColumnDialog() {
    const [open, setOpen] = useState(false);
    const { addColumn } = useBoardColumns();

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger className="board-column bg-sidebar-ring flex grow items-center justify-center text-xl font-semibold">
                + New Column
            </DialogTrigger>
            <ColumnForm
                open={open}
                onSuccess={(column) => {
                    addColumn(column);
                    setOpen(false);
                }}
            />
        </Dialog>
    );
}
