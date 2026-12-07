import { Column } from "@/types";
import ColumnContainer from "./column-container";
import BoardColumnsProvider from "./board-columns-provider";

export default function Board({ columns }: { columns: Column[] }) {
    return (
        <main className="bg-secondary">
            <div className="main-layout flex flex-col items-center">
                <BoardColumnsProvider initialColumns={columns}>
                    <ColumnContainer />
                </BoardColumnsProvider>
            </div>
        </main>
    );
}
