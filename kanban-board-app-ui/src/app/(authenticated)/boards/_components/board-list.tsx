"use client";

import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { BoardListResponse } from "@/types";
import BoardItem from "./board-item";
import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";
import { SquareDashedKanban } from "lucide-react";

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
