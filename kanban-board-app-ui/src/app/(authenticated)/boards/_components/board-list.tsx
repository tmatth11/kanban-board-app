"use client";

import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
} from "@/components/ui/sidebar";
import { POSTS_PER_PAGE } from "@/constants";
import { getBoards } from "@/lib/queries/board";
import { PaginatedBoards } from "@/types";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import BoardItem from "./board-item";

export default function BoardList({
    boards,
    boardCount,
    hasMore,
}: {
    boards: PaginatedBoards["boards"] | null;
    boardCount: PaginatedBoards["totalCount"] | null;
    hasMore: PaginatedBoards["hasMore"] | null;
}) {
    const [offset, setOffset] = useState<number | null>(POSTS_PER_PAGE);
    const [allBoards, setAllBoards] = useState<typeof boards>(boards);
    const [hasMoreData, setHasMoreData] = useState<typeof hasMore>(hasMore);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [scrollTrigger, isInView] = useInView();

    const handleDelete = (boardId: string) => {
        setAllBoards((prevBoards) =>
            prevBoards
                ? prevBoards.filter((board) => board.id !== boardId)
                : null,
        );
    };

    useEffect(() => {
        if (!isInView || !hasMoreData || offset === null || isLoadingMore) {
            return;
        }

        let cancelled = false;

        async function fetchMoreBoards() {
            setIsLoadingMore(true);
            try {
                const boardsResult = await getBoards(offset!, POSTS_PER_PAGE);
                if (cancelled) return;

                if (boardsResult.success && boardsResult.data.boards) {
                    setAllBoards((prevBoards) => [
                        ...(prevBoards ?? []),
                        ...boardsResult.data.boards,
                    ]);
                    setHasMoreData(boardsResult.data.hasMore);
                    setOffset((prevOffset) =>
                        prevOffset !== null
                            ? prevOffset + POSTS_PER_PAGE
                            : null,
                    );
                }
            } finally {
                if (!cancelled) {
                    setIsLoadingMore(false);
                }
            }
        }

        void fetchMoreBoards();

        return () => {
            cancelled = true;
        };
    }, [isInView, hasMoreData, offset, isLoadingMore]);

    return (
        <SidebarGroup>
            <SidebarGroupLabel>
                ALL BOARDS ({boardCount ?? "?"})
            </SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu>
                    {allBoards?.map((board) => (
                        <BoardItem 
                            key={board.id} 
                            board={board}
                            onDelete={handleDelete}
                        />
                    ))}
                </SidebarMenu>
                {hasMoreData && <div ref={scrollTrigger}>Loading...</div>}
            </SidebarGroupContent>
        </SidebarGroup>
    );
}
