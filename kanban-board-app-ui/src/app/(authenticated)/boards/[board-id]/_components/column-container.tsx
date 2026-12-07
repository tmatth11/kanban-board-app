import { Column } from "@/types";
import BoardColumn from "./board-column";
import { NewColumnDialog } from "./new-column-dialog";

export default function ColumnContainer({ columns }: { columns: Column[] }) {
    return (
        <div className="bg-card h-[calc(100svh-10rem)] w-full overflow-auto">
            <div className="flex w-full min-h-full flex-col md:w-max md:min-w-full md:flex-row">
                {columns.map((column) => (
                    <BoardColumn key={column.id} column={column} />
                ))}
                <NewColumnDialog />
            </div>
        </div>
    );
}
