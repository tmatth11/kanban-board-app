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
import {
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { EllipsisVertical, SquareDashedKanban } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import DeleteBoardButton from "./delete-board-button";
import { BoardSummary } from "@/types/board";

export default function BoardItem({ board }: { board: BoardSummary }) {
    const params = useParams<{ "board-id"?: string }>();
    const isActive = params?.["board-id"] === board.id;

    const { setOpenMobile } = useSidebar();

    return (
        <SidebarMenuItem className="flex items-center justify-between gap-1">
            <SidebarMenuButton
                className="flex items-center gap-2"
                isActive={isActive}
                render={
                    <Link
                        href={`/boards/${board.id}`}
                        onClick={() => setOpenMobile(false)}
                    />
                }
            >
                <SquareDashedKanban />
                <p className="overflow-hidden text-ellipsis">{board.name}</p>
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
                        <DeleteBoardButton boardId={board.id} />
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </SidebarMenuItem>
    );
}
