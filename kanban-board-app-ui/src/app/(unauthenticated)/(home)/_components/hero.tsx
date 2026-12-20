import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";

export default function Hero() {
    return (
        <section className="mx-auto min-h-[75svh] w-full max-w-4xl pt-10">
            <div className="flex flex-col items-center gap-4 text-center">
                <div className="max-w-md">
                    <h1 className="mb-4 text-4xl font-bold md:text-5xl">
                        Visually <span className="text-blue-500">organize</span>{" "}
                        all your tasks
                    </h1>
                    <p className="text-muted-foreground">
                        Stop forgetting what needs to be done.
                    </p>
                    <p className="text-muted-foreground">
                        Keep track of all of your tasks any time you want.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Link
                        href="/auth/sign-up"
                        className={buttonVariants({
                            size: "lg",
                        })}
                    >
                        Try It Free
                    </Link>
                    <Link
                        href="/auth/login"
                        className={buttonVariants({
                            size: "lg",
                            variant: "outline",
                        })}
                    >
                        Log In
                    </Link>
                </div>
            </div>
        </section>
    );
}
