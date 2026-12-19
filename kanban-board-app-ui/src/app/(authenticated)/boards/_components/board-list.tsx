"use client";

import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import BoardItem from "./board-item";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";
import { SquareDashedKanban } from "lucide-react";
import { BoardListResponse } from "@/types/board";

export default function BoardList({
    boards,
}: {
    boards: BoardListResponse["boards"] | null;
}) {
    return (
        <SidebarGroup>
            <SidebarGroupLabel>
                ALL BOARDS ({boards ? boards.length : "?"})
            </SidebarGroupLabel>
            <SidebarGroupContent>
                <ScrollArea className={"h-dvh pr-4"}>
                    <SidebarMenu>
                        {!boards || boards.length === 0 ? (
                            <p>There are no boards to display.</p>
                        ) : (
                            boards.map((board) => (
                                <BoardItem key={board.id} board={board} />
                            ))
                        )}
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                className="flex items-center gap-2 text-sidebar-primary!"
                                render={<Link href="/create-board" />}
                            >
                                <SquareDashedKanban />
                                Create New Board
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </ScrollArea>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
