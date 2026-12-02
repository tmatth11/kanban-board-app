import { Metadata } from "next";
import BoardFormView from "../../_components/board-form-view";
import z from "zod";
import { notFound } from "next/navigation";
import { getBoard } from "@/lib/queries/board";

export const instant = false;

export const metadata: Metadata = {
    title: "Edit Board",
    description: "Fill out the form below to edit your board.",
};

const IdParamSchema = z.coerce.string().pipe(z.uuid());

export default async function EditBoardPage({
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
        <>
            <BoardFormView board={boardResult.data} />
        </>
    );
}
