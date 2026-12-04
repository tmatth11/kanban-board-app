import Footer from "@/app/_components/footer";
import { SidebarProvider } from "@/components/ui/sidebar";
import BoardsSidebar from "./_components/boards-sidebar";
import { getBoards } from "@/lib/queries/board";
import { POSTS_PER_PAGE } from "@/constants";

export const instant = false;

export default async function BoardLayout({
    children,
}: LayoutProps<"/boards">) {
    const boardsResult = await getBoards(0, POSTS_PER_PAGE);
    let boards = null;
    let boardCount = null;
    let hasMore = null;

    if (boardsResult.success) {
        boards = boardsResult.data.boards
        boardCount = boardsResult.data.totalCount
        hasMore = boardsResult.data.hasMore
    }

    return (
        <div className="mx-auto w-full max-w-[1920px]">
            <SidebarProvider>
                <BoardsSidebar boards={boards} boardCount={boardCount} hasMore={hasMore} className="relative h-full border-r" />
                <div className="w-full">{children}</div>
            </SidebarProvider>
            <Footer />
        </div>
    );
}
