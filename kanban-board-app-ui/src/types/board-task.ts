import { ActionResult } from "./api";
import { Subtask } from "./subtask";

export interface BoardTasks {
    id: string;
    columnId: string;
    title: string;
    position: number;
    completedSubtasksCount: number;
    totalSubtasksCount: number;
}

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