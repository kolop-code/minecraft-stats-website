import {useEffect, useState} from "react";
import {getMinecraftTexture} from "./minecraftRenderer.ts";

export function getStringTime(time: number): string {
    return `${String(Math.floor(time / 1_200) % 60).padStart(2, "0")}:${String(Math.floor(time / 20) % 60).padStart(2, "0")}`;
}

export function getAsset({
                             path
                         }: {
    path: string;
}) {
    const [tex, setTex] = useState<string>();

    useEffect(() => {
        let tex1Cancelled = false;

        getMinecraftTexture(path)
            .then((url) => {
                if (!tex1Cancelled) setTex(url);
            })

        return () => {
            tex1Cancelled = true;
        }
    })

    return tex;
}

export function getPreferencies<T>(path: string, initial_value: T) {
    const [value, setValue] = useState<T>(initial_value);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        try {
            const stored = localStorage.getItem(path);

            if (stored !== null) {
                setValue(JSON.parse(stored) as T);
            }
        } catch (error) {
            console.error(error);
        }

        setLoaded(true);
    }, [path])

    useEffect(() => {
        if (!loaded) return;
        localStorage.setItem(path, JSON.stringify(value));
    }, [path, value, loaded]);

    return [value, setValue] as const;
}