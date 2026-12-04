"use client";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useTheme } from "next-themes";

export default function ModeToggleOption() {
    const { theme, setTheme } = useTheme();
    
    return (
        <DropdownMenuItem
            className={"cursor-pointer"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
            Toggle Theme
        </DropdownMenuItem>
    );
}