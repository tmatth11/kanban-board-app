"use client";

import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
} from "@/components/ui/sidebar";
import { BoardListResponse } from "@/types";
import BoardItem from "./board-item";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function BoardList({
    boards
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
                                <BoardItem
                                    key={board.id}
                                    board={board}
                                />
                            ))
                        )}
                    </ScrollArea>
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
