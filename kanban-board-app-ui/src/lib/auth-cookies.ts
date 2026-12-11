import "server-only";

import { REFRESH_TOKEN_MAX_AGE } from "@/constants";
import { cookies } from "next/headers";

const baseOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
};

export async function setAuthCookies(tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}) {
    const cookieStore = await cookies();

    cookieStore.set("accessToken", tokens.accessToken, {
        ...baseOptions,
        maxAge: Math.max(tokens.expiresIn - 30, 1),
    });
    
    cookieStore.set("refreshToken", tokens.refreshToken, {
        ...baseOptions,
        maxAge: REFRESH_TOKEN_MAX_AGE,
    });
}

export async function getAccessToken() {
    const cookieStore = await cookies();
    
    return cookieStore.get("accessToken")?.value;
}