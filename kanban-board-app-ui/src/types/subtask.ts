import { ActionResult } from "./api";

export type Subtask = {
    id: string;
    boardTaskId: string;
    name: string;
    isCompleted: boolean;
    position: number;
};

export type SubtaskState = ActionResult<Subtask> | null;