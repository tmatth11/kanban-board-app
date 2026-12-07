"use client";

import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import ColumnForm from "./column-form";
import { useState } from "react";
import { useBoardColumns } from "./board-columns-provider";

export function NewColumnDialog() {
    const [open, setOpen] = useState(false);
    const { addColumn } = useBoardColumns();
    
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                className="board-column bg-sidebar-ring flex items-center justify-center text-xl font-semibold grow"
            >
                + New Column
            </DialogTrigger>
            <ColumnForm open={open} onSuccess={(column) => {
                addColumn(column);
                setOpen(false);
            }} />
        </Dialog>
    );
}
