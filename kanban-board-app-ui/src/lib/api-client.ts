import { ActionResult, ProblemDetails } from "@/types";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import "server-only";

async function redirectToLogin(): Promise<never> {
    redirect("/auth/logout");
}

export async function parseErrorResponse(
    res: Response,
): Promise<ActionResult<never>> {
    let problem: ProblemDetails | null = null;

    try {
        const contentType = res.headers.get("content-type") ?? "";
        if (
            contentType.includes("application/json") ||
            contentType.includes("application/problem+json")
        ) {
            problem = (await res.json()) as ProblemDetails;
        }
    } catch {}

    if (res.status === 401) {
        return {
            success: false,
            message:
                problem?.detail ||
                "Your session has expired. Please sign in again.",
        };
    }

    if (res.status === 403) {
        return {
            success: false,
            message:
                problem?.detail ||
                "You do not have permission to perform this action.",
        };
    }

    if (res.status === 400 || res.status === 422) {
        return {
            success: false,
            message:
                problem?.detail ||
                problem?.title ||
                "Please check your input and try again.",
            fieldErrors: problem?.errors,
        };
    }

    return {
        success: false,
        message:
            problem?.detail ||
            "Something went wrong on the server. Please try again later.",
    };
}

export async function authorizedFetch<T>(
    path: string,
    init: RequestInit = {},
): Promise<ActionResult<T>> {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;
    
    let response: Response;

    try {
        response = await fetch(`${process.env.API_URL}${path}`, {
            ...init,
            headers: {
                "Content-Type": "application/json",
                ...init.headers,
                ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
            },
            cache: "no-store",
        });
    } catch {
        return {
            success: false,
            message:
                "Unable to reach the server. Check your connection and try again.",
        };
    }

    // Request is unauthorized and user does not have refresh token stored as a cookie
    if (response.status === 401) {
        redirectToLogin();
    }

    // Return error if request was invalid
    if (!response.ok) {
        return parseErrorResponse(response);
    }

    // Return empty data
    if (response.status === 204) {
        return { success: true, data: null as T };
    }

    // Attempt to return data
    try {
        const data = (await response.json()) as T;
        return { success: true, data };
    } catch {
        return {
            success: false,
            message: "Received an invalid response format from the server.",
        };
    }
}
