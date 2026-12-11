"use client";

import { logOutUser } from "@/actions/auth-actions";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useTransition } from "react";

export default function LogOutOption() {
    const [isPending, startTransition] = useTransition();

    const handleLogout = () => {
        startTransition(async () => {
            await logOutUser();
        });
    };

    return (
        <DropdownMenuItem
            onClick={handleLogout} 
            disabled={isPending}
            className={"cursor-pointer"}
        >
            {isPending ? "Logging Out..." : "Log Out"}
        </DropdownMenuItem>
    );
}
