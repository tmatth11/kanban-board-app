import ColumnContainer from "./column-container";

export default function Board() {
    return (
        <main className="bg-secondary">
            <div className="main-layout flex flex-col items-center">
                <ColumnContainer />
            </div>
        </main>
    );
}
