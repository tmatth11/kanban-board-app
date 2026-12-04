"use server";

import { BoardListResponse, BoardSummary } from "@/types";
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

export async function getBoards() {
    const boardResult = await authorizedFetch<BoardListResponse>(
        "/api/Board",
        {
            method: "GET",
        },
    );

    return boardResult;
}
