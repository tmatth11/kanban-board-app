import { Subtask } from "@/types";

export default function SubtaskForm({
    subtask,
    taskId,
    onSuccess,
    onCancel
}: {
    subtask?: Subtask;
    taskId?: string;
    onSuccess: (subtask: Subtask) => void;
    onCancel: () => void;
}) {
    return (
        <>
            SubtaskForm works!
        </>
    )
}