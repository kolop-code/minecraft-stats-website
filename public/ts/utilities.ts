
export function getStringTime(time: number): string {
    return `${String(Math.floor(time / 1_200) % 60).padStart(2, "0")}:${String(Math.floor(time / 20) % 60).padStart(2, "0")}`;
}