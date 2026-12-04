"use server";

import { BoardCount, BoardSummary } from "@/types";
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

export async function getBoardCount() {
    const boardResult = await authorizedFetch<BoardCount>(
        "/api/Board/count",
        {
            method: "GET",
        },
    );

    return boardResult;
}
