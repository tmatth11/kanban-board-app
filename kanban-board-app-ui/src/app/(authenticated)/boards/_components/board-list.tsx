"use client";

import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
} from "@/components/ui/sidebar";
import { BoardListResponse } from "@/types";
import BoardItem from "./board-item";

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
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
