import { Metadata } from "next";
import EmptyBoard from "./_components/empty-board";
import EmptyBoardHeader from "./_components/empty-board-header";

export const metadata: Metadata = {
    title: "Empty Board",
    description: "There is no board selected.",
};

export default function EmptyBoardPage() {
    return (
        <>
            <EmptyBoardHeader />
            <EmptyBoard />
        </>
    );
}
