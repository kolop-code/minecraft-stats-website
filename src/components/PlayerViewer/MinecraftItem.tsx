import { useEffect, useRef } from "react";
import {getMinecraftAssets} from "../../../public/ts/minecraftRenderer.ts";

interface MinecraftItemProps {
    id: string;
    size: number;
    x: number;
    y: number;
}

export default function MinecraftItem({ id, size, x, y }: MinecraftItemProps) {

    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let cancelled = false;

        async function render() {
            const [
                { renderItem, configure },
                THREE
            ] = await Promise.all([
                import("block-model-renderer"),
                import("three")
            ]);

            configure({ THREE });

            const assets = await getMinecraftAssets();
            const canvas = document.createElement("canvas");

            const result = await renderItem({
                id,
                assets,
                width: 128,
                height: 128,
                canvas: canvas,
            });

            if (cancelled) return;

            canvas.style.width = "100%";
            canvas.style.height = "100%";
            canvas.style.imageRendering = "pixelate";

            // Handle the returned browser canvas here.
            // @ts-ignore
            containerRef.current?.appendChild(result);
        }

        render();

        return () => {
            cancelled = true;
        };
    }, [id]);

    return (
        <div
            className="player-item"
            ref={containerRef}
            style={{
                width: size,
                height: size,
                top: y,
                left: x,
                imageRendering: "pixelated"
            }}
        />
    );
}