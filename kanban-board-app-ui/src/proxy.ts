import { NextRequest, NextResponse } from "next/server";
import { RefreshResult } from "./types/auth";

const unauthenticatedRoutes = new Set<string>([
    "/auth/login",
    "/auth/sign-up",
    "/",
]);

const authenticatedRoutes = new Set<string>(["/boards", "/create-board"]);

const EDIT_BOARD_PREFIX = "/edit-board/";
const BOARDS_PREFIX = "/boards/";

async function refreshTokens(
    refreshToken: string,
): Promise<RefreshResult | null> {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/refresh`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken }),
            cache: "no-store",
        });

        if (!res.ok) return null;

        return (await res.json()) as RefreshResult;
    } catch {
        return null;
    }
}

function cookieOptions(maxAge?: number) {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax" as const,
        path: "/",
        ...(maxAge ? { maxAge } : {}),
    };
}

export async function proxy(request: NextRequest) {
    const pathname = request.nextUrl.pathname;

    const accessToken = request.cookies.get("accessToken")?.value;
    const refreshToken = request.cookies.get("refreshToken")?.value;
    const hasAnyTokenCookie = Boolean(accessToken || refreshToken);

    const isUnauthenticatedRoute = unauthenticatedRoutes.has(pathname);
    const isAuthenticatedRoute =
        authenticatedRoutes.has(pathname) ||
        pathname === "/edit-board" ||
        pathname.startsWith(EDIT_BOARD_PREFIX) ||
        pathname.startsWith(BOARDS_PREFIX);

    // Redirect authenticated users to boards
    if (isUnauthenticatedRoute && hasAnyTokenCookie) {
        return NextResponse.redirect(new URL("/boards", request.url));
    }

    if (isAuthenticatedRoute) {
        // Redirect user to login if they have no token cookies
        if (!hasAnyTokenCookie) {
            return NextResponse.redirect(new URL("/auth/login", request.url));
        }

        // User does not have access token cookie but they do have refresh token cookie
        if (!accessToken && refreshToken) {
            const refreshed = await refreshTokens(refreshToken);

            if (!refreshed) {
                const res = NextResponse.redirect(
                    new URL("/auth/login", request.url),
                );

                res.cookies.delete("accessToken");
                res.cookies.delete("refreshToken");

                return res;
            }

            const accessMaxAge = Math.max(refreshed.expiresIn - 30, 1);

            // Set new cookies in this request if tokens have refreshed successfully
            request.cookies.set("accessToken", refreshed.accessToken);
            request.cookies.set("refreshToken", refreshed.refreshToken);

            const response = NextResponse.next({ request });

            response.cookies.set(
                "accessToken",
                refreshed.accessToken,
                cookieOptions(accessMaxAge),
            );

            response.cookies.set(
                "refreshToken",
                refreshed.refreshToken,
                // 14 days
                cookieOptions(60 * 60 * 24 * 14),
            );

            return response;
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/",
        "/auth/login",
        "/auth/sign-up",
        "/boards",
        "/boards/:path*",
        "/create-board",
        "/edit-board",
        "/edit-board/:path*",
    ],
};
