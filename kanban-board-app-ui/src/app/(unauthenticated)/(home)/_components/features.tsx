import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { HandGrab, SquareKanban, Lock } from "lucide-react";

export default function Features() {
    return (
        <section className="mx-auto max-w-5xl px-4 pb-24 md:pb-32 lg:pb-40">
            <div className="mb-10 text-center">
                <h2 className="mb-4 text-3xl font-semibold md:text-4xl">
                    Features
                </h2>
                <p className="text-muted-foreground">
                    See what you&apos;re missing out on.
                </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Card className="feature-card">
                    <CardHeader>
                        <div className="feature-card-header">
                            <div className="filled-icon">
                                <HandGrab size={32} />
                            </div>
                            <span className="feature-card-title">
                                Drag and Drop Interface
                            </span>
                        </div>
                    </CardHeader>
                    <CardContent>
                        Drag your tasks across different columns on your board.
                    </CardContent>
                </Card>
                <Card className="feature-card">
                    <CardHeader>
                        <div className="feature-card-header">
                            <div className="filled-icon">
                                <SquareKanban size={32} />
                            </div>
                            <span className="feature-card-title">
                                Multiple Boards
                            </span>
                        </div>
                    </CardHeader>
                    <CardContent>
                        Create as many boards as you want.
                    </CardContent>
                </Card>
                <Card className="feature-card">
                    <CardHeader>
                        <div className="feature-card-header">
                            <div className="filled-icon">
                                <Lock size={32} />
                            </div>
                            <span className="feature-card-title">
                                All Private Boards
                            </span>
                        </div>
                    </CardHeader>
                    <CardContent>
                        Only you can see and interact with your own boards.
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}
