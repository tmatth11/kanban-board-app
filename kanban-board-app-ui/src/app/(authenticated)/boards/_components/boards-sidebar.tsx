"use client";

import Logo from "@/app/_components/logo";
import { Button } from "@/components/ui/button";
import { Sidebar, SidebarContent, SidebarHeader, useSidebar } from "@/components/ui/sidebar";
import { X } from "lucide-react";
import BoardList from "./board-list";
import { BoardListResponse } from "@/types/board";

export default function BoardsSidebar({
    boards,
    ...props
}: React.ComponentProps<typeof Sidebar> & {
    boards: BoardListResponse["boards"] | null;
}) {
    const { setOpenMobile } = useSidebar();

    const handleSidebarClose = () => {
        setOpenMobile(false);
    };

    return (
        <Sidebar {...props}>
            <SidebarHeader>
                <div className="flex justify-between gap-2">
                    <Logo path="/boards" onSidebarClose={handleSidebarClose} />
                    <Button
                        variant="ghost"
                        className="md:hidden"
                        aria-label="Close sidebar"
                        title="Close sidebar"
                        onClick={handleSidebarClose}
                    >
                        <X />
                    </Button>
                </div>
            </SidebarHeader>
            <SidebarContent>
                <BoardList boards={boards} />
            </SidebarContent>
        </Sidebar>
    );
}
