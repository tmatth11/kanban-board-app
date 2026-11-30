import { buttonVariants } from "@/components/ui/button";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from "@/components/ui/empty";
import { SquareExclamationPoint } from "lucide-react";
import Link from "next/link";

export default function EmptyBoardHeader() {
    return (
        <main className="main-layout">
            <div className="flex flex-col items-center">
                <Empty>
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <SquareExclamationPoint />
                        </EmptyMedia>
                        <EmptyTitle>No Board Selected</EmptyTitle>
                        <EmptyDescription>
                            You haven&apos;t selected a board yet. Go ahead and
                            create a new one or select an existing one from the
                            sidebar.
                        </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                        <Link
                            href="/create-board"
                            className={buttonVariants({
                                size: "lg",
                                variant: "default",
                                className: "text-base!",
                            })}
                        >
                            Create Board
                        </Link>
                    </EmptyContent>
                </Empty>
            </div>
        </main>
    );
}
