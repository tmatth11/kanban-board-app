import { Metadata } from "next";
import BoardFormView from "../_components/board-form-view";

export const metadata: Metadata = {
    title: "Create Board",
    description: "Fill out the form below to add a board.",
};

export default function CreateBoardPage() {
    return (
        <>
            <BoardFormView />
        </>
    );
}
