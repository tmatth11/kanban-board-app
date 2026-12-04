"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { BoardSummary } from "@/types";
import { EllipsisVertical, SquareDashedKanban } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import DeleteBoardButton from "./delete-board-button";

export default function BoardItem({
    board,
    onDelete,
}: {
    board: BoardSummary;
    onDelete: (id: string) => void;
}) {
    const params = useParams<{ "board-id"?: string }>();
    const isActive = params?.["board-id"] === board.id;

    return (
        <SidebarMenuItem className="flex items-center justify-between gap-1">
            <SidebarMenuButton
                className="flex items-center gap-2"
                isActive={isActive}
                render={<Link href={`/boards/${board.id}`} />}
            >
                <SquareDashedKanban />
                <p>{board.name}</p>
            </SidebarMenuButton>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            variant="outline"
                            size="icon-sm"
                            aria-label={`Board actions for ${board.name}`}
                        />
                    }
                >
                    <EllipsisVertical aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Board actions</DropdownMenuLabel>
                        <DropdownMenuItem
                            render={
                                <Link
                                    href={`/edit-board/${board.id}`}
                                    className="cursor-pointer"
                                >
                                    Edit
                                </Link>
                            }
                        />
                        <DeleteBoardButton boardId={board.id} onDelete={onDelete} />
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </SidebarMenuItem>
    );
}
