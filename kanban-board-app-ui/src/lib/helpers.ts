import z from "zod";

export function toFirstFieldErrors<T>(error: z.ZodError<T>): Record<string, string[]> {
    const { fieldErrors } = z.flattenError(error);
    const result: Record<string, string[]> = {};

    for (const [key, messages] of Object.entries(fieldErrors)) {
        if (Array.isArray(messages) && messages[0]) {
            result[key] = [messages[0]];
        }
    }

    return result;
}
