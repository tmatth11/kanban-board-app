export type SignUpUserState = {
    error?: string;
    fieldErrors?: {
        email?: string;
        password?: string;
        confirmPassword?: string;
    };
} | null;

export type LoginUserState = {
    error?: string;
} | null;

export type IdentityProblem = {
    title?: string;
    detail?: string;
    errors?: Record<string, string[]>;
};

export type RefreshResult = {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
};