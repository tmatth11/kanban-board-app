export type SignUpUserState = {
    error?: string;
} | null;

export type LoginUserState = {
    error?: string;
} | null;

export type ActionResult<T = void> =
    | { success: true; data: T }
    | {
          success: false;
          message: string;
          fieldErrors?: Record<string, string[]>;
      };

export interface ProblemDetails {
    title?: string;
    detail?: string;
    status?: number;
    errors?: Record<string, string[]>;
}

export interface BoardSummary {
    id: string;
    name: string;
    description?: string;
    createdAt: string;
}

export type BoardState = ActionResult<BoardSummary> | null;

export interface PaginatedBoards {
    boards: BoardSummary[];
    totalCount: number;
    hasMore: boolean;
}