import { Suspense } from "react";
import BoardFormWrapper from "./board-form-wrapper";
import { BoardDetails } from "@/types/board";

export default function BoardFormView({ board }: {
    board?: BoardDetails;
}) {
    return (
        <div className="bg-secondary">
            <main className="main-layout flex flex-col items-center">
                <h3 className="text-xl font-semibold">
                    {board ? "Edit" : "Add"} Board
                </h3>
                <p>
                    Fill out the form below to{" "}
                    {board ? "edit your" : "add a"} board.
                </p>
                <Suspense fallback={<p className="mt-4">Loading...</p>}>
                    <BoardFormWrapper board={board} />
                </Suspense>
            </main>
        </div>
    );
}
