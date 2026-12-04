"use server";

import { BoardSummary, PaginatedBoards } from "@/types";
import { authorizedFetch } from "../api-client";

export async function getBoard(boardId: string) {
    // Send GET request to /api/Board/{boardId} using authorized fetch
    const boardResult = await authorizedFetch<BoardSummary>(
        `/api/Board/${encodeURIComponent(boardId)}`,
        {
            method: "GET",
        },
    );

    return boardResult;
}

export async function getBoards(offset: number, limit: number) {
    const boardResult = await authorizedFetch<PaginatedBoards>(
        `/api/Board?offset=${offset}&limit=${limit}`,
        {
            method: "GET",
        },
    );

    return boardResult;
}
