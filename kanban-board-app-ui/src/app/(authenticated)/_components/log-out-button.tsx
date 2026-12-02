"use client";

import { logOutUser } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { useTransition } from "react";

export default function LogOutButton() {
    const [isPending, startTransition] = useTransition();

    const handleLogout = () => {
        startTransition(async () => {
            await logOutUser();
        });
    };

    return (
        <Button onClick={handleLogout} disabled={isPending}>
            {isPending ? "Logging Out..." : "Log Out"}
        </Button>
    );
}