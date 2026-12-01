export type SignUpUserState = {
    error?: string;
    email?: string;
    errors?: {
        email?: string[];
        password?: string[];
        confirmPassword?: string[];
    }
} | null;