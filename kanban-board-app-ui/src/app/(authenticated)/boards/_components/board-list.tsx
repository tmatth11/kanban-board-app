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
                    <ScrollArea className={"pr-4 h-dvh"}>
                        {!boards || boards.length === 0 ? (
                            <p>There are no boards to display.</p>
                        ) : (
                            boards.map((board) => (
                                <BoardItem key={board.id} board={board} />
                            ))
                        )}
                    </ScrollArea>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            className="flex items-center gap-2 text-primary!"
                            render={<Link href="/create-board" />}
                        >
                            <SquareDashedKanban />
                            Create New Board
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
