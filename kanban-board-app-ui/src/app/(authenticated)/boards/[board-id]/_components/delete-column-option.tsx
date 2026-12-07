"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useTransition } from "react";

export default function LogOutOption() {
    const [isPending, startTransition] = useTransition();

    const handleLogout = () => {
        startTransition(async () => {
            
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
