import { Column } from "@/types";
import ColumnOptionsDropdown from "./column-options-dropdown";
import { colorMap } from "@/constants";

export default function BoardColumn({ column }: { column: Column }) {
    return (
        <div className="board-column">
            {/* Column Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className={`bg-${colorMap[column.color]} h-4 w-4 rounded-full`}></div>
                    <p className="text-muted-foreground">{column.name} ({column.boardTasks.length})</p>
                </div>
                <ColumnOptionsDropdown column={column} />
            </div>
        </div>
    );
}
