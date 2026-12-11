import { Color } from "./types/column";

export const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 14;

export const colorMap: Record<Color, string> = {
    [Color.Gray]: "gray-500",
    [Color.Red]: "red-500",
    [Color.Orange]: "orange-500",
    [Color.Yellow]: "yellow-500",
    [Color.Green]: "green-500",
    [Color.Blue]: "blue-500",
    [Color.Purple]: "purple-500",
};

export const POSITION_GAP = 1000;