"use client";

import { BoardSummary } from "@/types";
import { usePathname } from "next/navigation";
import BoardForm from "./board-form";

export default function BoardFormWrapper({
    board,
}: {
    board?: BoardSummary;
}) {
    const pathname = usePathname();

    return <BoardForm key={pathname} board={board} />;
}
