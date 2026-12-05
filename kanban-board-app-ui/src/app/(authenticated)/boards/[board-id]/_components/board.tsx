import ColumnContainer from "./column-container";

export default function Board() {
    return (
        <main className="bg-secondary">
            <div className="flex flex-col items-center main-layout">
                <ColumnContainer />
            </div>
        </main>
    );
}
