"use client";

import Logo from "@/app/_components/logo";
import { Button } from "@/components/ui/button";
import { Sidebar, SidebarContent, SidebarHeader, useSidebar } from "@/components/ui/sidebar";
import { X } from "lucide-react";
import BoardList from "./board-list";
import { PaginatedBoards } from "@/types";

export default function BoardsSidebar({
    boards,
    boardCount,
    hasMore,
    ...props
}: React.ComponentProps<typeof Sidebar> & {
    boards: PaginatedBoards["boards"] | null;
    boardCount: PaginatedBoards["totalCount"] | null;
    hasMore: PaginatedBoards["hasMore"] | null;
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
                <BoardList boards={boards} boardCount={boardCount} hasMore={hasMore} />
            </SidebarContent>
        </Sidebar>
    );
}
