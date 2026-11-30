import { Metadata } from "next";
import BoardFormView from "../../_components/board-form-view";

export const metadata: Metadata = {
    title: "Edit Board",
    description: "Fill out the form below to edit your board.",
};

export default function EditBoardPage() {
    return (
        <>
            <BoardFormView />
        </>
    );
}
