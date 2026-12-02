// proxy.ts (or src/proxy.ts)
import { NextRequest, NextResponse } from "next/server";

const unauthenticatedRoutes = new Set<string>([
    "/auth/login",
    "/auth/sign-up",
    "/",
]);

const authenticatedRoutes = new Set<string>(["/boards", "/create-board"]);

const EDIT_BOARD_PREFIX = "/edit-board/";

export function proxy(request: NextRequest) {
    const pathname = request.nextUrl.pathname;

    const hasAccessToken = Boolean(request.cookies.get("accessToken")?.value);
    const hasRefreshToken = Boolean(request.cookies.get("refreshToken")?.value);
    const hasAnyTokenCookie = hasAccessToken || hasRefreshToken;

    const isUnauthenticatedRoute = unauthenticatedRoutes.has(pathname);
    const isAuthenticatedRoute =
        authenticatedRoutes.has(pathname) ||
        pathname === "/edit-board" ||
        pathname.startsWith(EDIT_BOARD_PREFIX);

    // Redirect authenticated users to boards
    if (isUnauthenticatedRoute && hasAnyTokenCookie) {
        return NextResponse.redirect(new URL("/boards", request.url));
    }

    if (isAuthenticatedRoute && !hasAnyTokenCookie) {
        const loginUrl = new URL("/auth/login", request.url);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/",
        "/auth/login",
        "/auth/sign-up",
        "/boards",
        "/create-board",
        "/edit-board",
        "/edit-board/:path*",
    ],
};
