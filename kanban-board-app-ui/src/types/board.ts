import { ActionResult } from "./api";
import { Column } from "./column";

export interface BoardSummary {
    id: string;
    name: string;
    description?: string;
    createdAt: string;
}

export type BoardState = ActionResult<BoardSummary> | null;

export interface BoardListResponse {
    boards: BoardSummary[];
}

export interface BoardDetails {
    id: string;
    name: string;
    description?: string;
    createdAt: string;
    columns: Column[];
}

export interface BoardPageProps {
    params: Promise<{
        "board-id": string;
    }>;
}