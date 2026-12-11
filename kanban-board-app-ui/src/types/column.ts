import { ActionResult } from "./api";
import { BoardTaskDetails, BoardTasks } from "./board-task";
import { Dispatch, SetStateAction } from "react";

export enum Color {
    Gray = "Gray",
    Red = "Red",
    Orange = "Orange",
    Yellow = "Yellow",
    Green = "Green",
    Blue = "Blue",
    Purple = "Purple",
}

export interface Column {
    id: string;
    name: string;
    color: Color;
    position: number;
    boardTasks: BoardTasks[]
}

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