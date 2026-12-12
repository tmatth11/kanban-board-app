import { BoardDetails } from "@/types/board";
import MobileSidebarTrigger from "../../../_components/mobile-sidebar-trigger";
import AddTaskButton from "./add-task-button";
import UserOptionsDropdown from "./user-options-dropdown";

export default function BoardHeader({ board }: { board: BoardDetails }) {
    return (
        <header className="top-bar">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
                <div className="flex w-full gap-4">
                    <MobileSidebarTrigger />
                    <div className="h-15 w-3/5 overflow-y-auto break-all">
                        <h2 className="text-2xl font-semibold md:text-3xl">{board.name}</h2>
                        <p>{board.description}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <AddTaskButton />
                    <UserOptionsDropdown />
                </div>
            </div>
        </header>
    );
}
