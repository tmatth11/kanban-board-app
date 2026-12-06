import { Column } from "@/types";
import BoardColumn from "./board-column";
import Link from "next/link";

export default function ColumnContainer({ columns }: { columns: Column[] }) {
    return (
        <div className="bg-card h-[calc(100svh-10rem)] w-full overflow-auto">
            <div className="flex w-full min-h-full flex-col md:w-max md:min-w-full md:flex-row">
                {columns.map((column) => (
                    <BoardColumn key={column.id} column={column} />
                ))}
                <Link 
                    href="#"
                    className="board-column bg-sidebar-ring flex items-center justify-center text-xl font-semibold">
                        + New Column
                </Link>
            </div>
        </div>
    );
}
