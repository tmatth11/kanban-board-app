import { Color, Column } from "@/types";
import TaskOptionsDropdown from "./task-options-dropdown";

const colorMap: Record<Color, string> = {
    [Color.Gray]: "bg-gray-500",
    [Color.Red]: "bg-red-500",
    [Color.Orange]: "bg-orange-500",
    [Color.Yellow]: "bg-yellow-500",
    [Color.Green]: "bg-green-500",
    [Color.Blue]: "bg-blue-500",
    [Color.Purple]: "bg-purple-500",
};

export default function BoardColumn({ column }: { column: Column }) {
    return (
        <div className="border-primary w-full border-b p-2 last:border-b-0 md:w-1/2 md:shrink-0 md:border-r md:border-b-0 md:last:border-r-0 lg:w-1/3">
            {/* Column Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className={`${colorMap[column.color]} h-4 w-4 rounded-full`}></div>
                    <p className="text-muted-foreground">{column.name} ({column.boardTasks.length})</p>
                </div>
                <TaskOptionsDropdown />
            </div>
        </div>
    );
}
