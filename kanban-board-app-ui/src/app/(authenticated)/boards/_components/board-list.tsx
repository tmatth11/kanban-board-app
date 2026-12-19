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
                <SidebarMenu>
                    <ScrollArea className={"h-dvh pr-4"}>
                        {!boards || boards.length === 0 ? (
                            <p>There are no boards to display.</p>
                        ) : (
                            boards.map((board) => (
                                <BoardItem key={board.id} board={board} />
                            ))
                        )}
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                className="text-blue-500! flex items-center gap-2"
                                render={<Link href="/create-board" />}
                            >
                                <SquareDashedKanban />
                                Create New Board
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </ScrollArea>
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
