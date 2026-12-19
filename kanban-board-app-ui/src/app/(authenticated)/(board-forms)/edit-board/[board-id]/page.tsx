import BoardFormView from "../../_components/board-form-view";
import { getBoard } from "@/lib/queries/board";
import { BoardPageProps } from "@/types/board";

export const instant = false;

export async function generateMetadata({ params }: BoardPageProps) {
    const boardResult = await getBoard(params);

    return {
        title: `Edit ${boardResult.data.name}`,
        description: `Fill out the form below to edit ${boardResult.data.name}`,
    };
};

export default async function EditBoardPage({
    params,
}: BoardPageProps) {
    const boardResult = await getBoard(params);

    return (
        <>
            <BoardFormView board={boardResult.data} />
        </>
    );
}
