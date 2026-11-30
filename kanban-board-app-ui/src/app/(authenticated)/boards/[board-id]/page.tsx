import Board from "./_components/board";
import BoardHeader from "./_components/board-header";

export default async function BoardPage() {
    return (
        <>
            <BoardHeader />
            <Board />
        </>
    );
}