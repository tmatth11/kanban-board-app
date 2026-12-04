import { BoardDetails } from "@/types";
import MobileSidebarTrigger from "../../_components/mobile-sidebar-trigger";

export default function BoardHeader({ board }: { board: BoardDetails }) {
    return (
        <header className="top-bar">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
                <div className="flex gap-4 w-full">
                    <MobileSidebarTrigger />
                    <div className="h-15 w-3/5 overflow-y-auto break-all">
                        <h2 className="text-3xl">{board.name}</h2>
                        <p>{board.description}</p>
                    </div>
                </div>
            </div>
        </header>
    );
}
