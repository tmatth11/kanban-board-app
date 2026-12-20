"use server";

import { BoardDetails, BoardListResponse, BoardPageProps } from "@/types/board";
import { authorizedFetch } from "../api-client";
import { cache } from "react";
import z from "zod";
import { notFound } from "next/navigation";

const IdParamSchema = z.coerce.string().pipe(z.uuid());

export const getBoard = cache(
    async (paramsPromise: BoardPageProps["params"]) => {
        const resolvedParams = await paramsPromise;
        const result = IdParamSchema.safeParse(resolvedParams["board-id"]);

        if (!result.success) {
            notFound();
        }

        const boardId = result.data;

        // Send GET request to /api/Board/{boardId} using authorized fetch
        const boardResult = await authorizedFetch<BoardDetails>(
            `/api/Board/${encodeURIComponent(boardId)}`,
            {
                method: "GET",
            },
        );

        if (!boardResult.success) {
            notFound();
        }

        return boardResult;
    },
);

export async function getBoards() {
    const boardResult = await authorizedFetch<BoardListResponse>("/api/Board", {
        method: "GET",
    });

    return boardResult;
}
