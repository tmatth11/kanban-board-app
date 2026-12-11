"use client";

import { usePathname } from "next/navigation";
import BoardForm from "./board-form";
import { BoardSummary } from "@/types/board";

export default function BoardFormWrapper({
    board,
}: {
    board?: BoardSummary;
}) {
    const pathname = usePathname();

    return <BoardForm key={pathname} board={board} />;
}
