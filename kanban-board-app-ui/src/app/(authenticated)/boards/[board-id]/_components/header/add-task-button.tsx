"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useBoardColumns } from "../column/board-columns-provider";
import AddTaskForm from "./add-task-form";

export default function AddTaskButton() {
    const [open, setOpen] = useState(false);
    const { addTask, columns } = useBoardColumns();

    if (columns.length === 0) return null;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                render={
                    <Button size="lg"
                        aria-label="Add new task"
                    >
                        <Plus size="60" />
                        <span className="hidden md:block">Add New Task</span>
                    </Button>
                }
            />
            <AddTaskForm open={open} onSuccess={(task) => {
                addTask(task);
                setOpen(false);
            }} />
        </Dialog>
    );
}
