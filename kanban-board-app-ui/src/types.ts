import { Dispatch, SetStateAction } from "react";

export type SignUpUserState = {
    error?: string;
    fieldErrors?: {
        email?: string;
        password?: string;
        confirmPassword?: string;
    };
} | null;

export type LoginUserState = {
    error?: string;
} | null;

export type IdentityProblem = {
    title?: string;
    detail?: string;
    errors?: Record<string, string[]>;
};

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

export interface BoardListResponse {
    boards: BoardSummary[];
}

export enum Color {
    Gray = "Gray",
    Red = "Red",
    Orange = "Orange",
    Yellow = "Yellow",
    Green = "Green",
    Blue = "Blue",
    Purple = "Purple",
}

export interface BoardTasks {
    id: string;
    columnId: string;
    title: string;
    position: number;
    completedSubtasksCount: number;
    totalSubtasksCount: number;
}

export interface Column {
    id: string;
    name: string;
    color: Color;
    position: number;
    boardTasks: BoardTasks[]
}

export interface BoardDetails {
    id: string;
    name: string;
    description?: string;
    createdAt: string;
    columns: Column[];
}

export type RefreshResult = {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
};

export type ColumnState = ActionResult<Column> | null;

export type BoardColumnsContextValue = {
    columns: Column[];
    addColumn: (column: Column) => void;
    updateColumn: (column: Column) => void;
    removeColumn: (columnId: string) => void;
    reorderColumns: (next: Column[], moveId: string) => Promise<string | null>;setColumns: Dispatch<SetStateAction<Column[]>>;
    addTask: (task: BoardTaskDetails) => void;
    updateTask: (taskId: string, patch: Partial<BoardTasks>) => void;
    removeTask: (taskId: string) => void;
    commitTaskMove: (taskId: string, snapshot: Column[]) => Promise<void>;
};

export type Subtask = {
    id: string;
    boardTaskId: string;
    name: string;
    isCompleted: boolean;
    position: number;
};

export type BoardTaskDetails = {
    id: string;
    columnId: string;
    title: string;
    description: string | null;
    position: number;
    createdAt: string;
    subtasks: Subtask[];
};

export type BoardTaskState = ActionResult<BoardTaskDetails> | null;

export type SubtaskState = ActionResult<Subtask> | null;