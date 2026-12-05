import Footer from "@/app/_components/footer";
import { SidebarProvider } from "@/components/ui/sidebar";
import BoardsSidebar from "./_components/boards-sidebar";
import { getBoards } from "@/lib/queries/board";

export const instant = false;

export default async function BoardLayout({
    children,
}: LayoutProps<"/boards">) {
    const boardsResult = await getBoards();
    let boards = null;

    if (boardsResult.success) {
        boards = boardsResult.data.boards;
    }

    return (
        <div className="mx-auto w-full max-w-[1920px] overflow-x-hidden">
            <SidebarProvider className="**:data-[slot=sidebar]:relative">
                <BoardsSidebar
                    boards={boards}
                    className="absolute h-auto border-r"
                />
                <div className="min-w-0 flex-1">{children}</div>
            </SidebarProvider>
            <Footer />
        </div>
    );
}
