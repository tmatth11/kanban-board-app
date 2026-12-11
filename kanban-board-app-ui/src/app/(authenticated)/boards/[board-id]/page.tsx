import z from "zod";
import BoardHeader from "./_components/header/board-header";
import { notFound } from "next/navigation";
import { getBoard } from "@/lib/queries/board";
import BoardColumnsProvider from "./_components/column/board-columns-provider";
import Board from "./_components/board/board";

export const instant = false;

const IdParamSchema = z.coerce.string().pipe(z.uuid());

export default async function BoardPage({
    params,
}: {
    params: Promise<{
        "board-id": string;
    }>;
}) {
    const resolvedParams = await params;
    const result = IdParamSchema.safeParse(resolvedParams["board-id"]);
    if (!result.success) {
        notFound();
    }

    const boardId = result.data;
    const boardResult = await getBoard(boardId);

    if (!boardResult.success) {
        notFound();
    }

    return (
        <BoardColumnsProvider initialColumns={boardResult.data.columns}>
            <BoardHeader board={boardResult.data} />
            <Board key={boardId} />
        </BoardColumnsProvider>
    );
}
