import "./globals.css";
import { Instrument_Sans } from "next/font/google";
import { cn } from "@/lib/helpers";
import { ThemeProvider } from "./_components/theme-provider";

const instrumentSans = Instrument_Sans({
    subsets: ["latin"],
    variable: "--font-sans",
});

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body
                className={`${cn("font-sans", instrumentSans.variable)} flex min-h-dvh flex-col antialiased`}
            >
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}
