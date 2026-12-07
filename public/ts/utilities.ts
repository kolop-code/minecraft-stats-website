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