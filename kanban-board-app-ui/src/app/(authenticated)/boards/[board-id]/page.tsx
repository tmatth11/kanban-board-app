import BoardHeader from "./_components/header/board-header";
import { getBoard } from "@/lib/queries/board";
import BoardColumnsProvider from "./_components/column/board-columns-provider";
import Board from "./_components/board/board";
import { BoardPageProps } from "@/types/board";

export const instant = false;

export async function generateMetadata({ params }: BoardPageProps) {
    const boardResult = await getBoard(params);

    return {
        title: `${boardResult.data.name}`,
        description: `${boardResult.data.description ? boardResult.data.description : `Contents of ${boardResult.data.name}`}`,
    };
}

export default async function BoardPage({ params }: BoardPageProps) {
    const boardResult = await getBoard(params);

    return (
        <BoardColumnsProvider initialColumns={boardResult.data.columns}>
            <BoardHeader board={boardResult.data} />
            <Board key={boardResult.data.id} />
        </BoardColumnsProvider>
    );
}
