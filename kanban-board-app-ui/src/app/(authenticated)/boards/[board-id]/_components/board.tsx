import { Column } from "@/types";
import ColumnContainer from "./column-container";

export default function Board({ columns }: { columns: Column[] }) {
    return (
        <main className="bg-secondary">
            <div className="main-layout flex flex-col items-center">
                <ColumnContainer columns={columns} />
            </div>
        </main>
    );
}
