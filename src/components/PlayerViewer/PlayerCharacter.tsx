import {type JSX, useEffect, useRef} from "react";
import {IdleAnimation, SkinViewer, WalkingAnimation} from "skinview3d";
import {Color} from "three";

interface Props {
    width: number;
    height: number;
    auto_rotate?: boolean;
    animate?: boolean;
    skin_url: string;
    cape_url: string;
    model: string;
}

export function PlayerCharacter({
                                    width,
                                    height,
                                    auto_rotate = true,
                                    animate = true,
                                    skin_url,
                                    cape_url,
                                    model
                                }: Props): JSX.Element {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const viewerRef = useRef<SkinViewer | null>(null);

    // Initialize viewer
    useEffect(() => {
        if (!canvasRef.current) return;

        const viewer = new SkinViewer({
            canvas: canvasRef.current,
            width: width,
            height: height
        });

        viewerRef.current = viewer;

        viewer.autoRotate = auto_rotate;
        viewer.autoRotateSpeed = (2 * Math.PI) / 12;

        if (animate) {
            viewer.animation = new IdleAnimation();
        }

        return () => {
            viewer.dispose();
            viewerRef.current = null;
        };
    }, []);

    // Update skin
    useEffect(() => {
        if (skin_url == null) {
            if (model.toLowerCase() === "classic") viewerRef.current?.loadSkin(`${import.meta.env.BASE_URL}imgs/minecraft/default_skins/wide.png`)
            else viewerRef.current?.loadSkin(`${import.meta.env.BASE_URL}imgs/minecraft/default_skins/slim.png`)
        } else {
            viewerRef.current?.loadSkin(skin_url);
        }

        viewerRef.current?.loadCape(cape_url)

        // viewerRef.current!.background = Color.NAMES.blue;
    }, [skin_url]);

    return (
        <canvas
            className="player-character"
            ref={canvasRef}
            style={{
                width: "100%",
                height: "100%",
                display: "block"
            }}
        />
    );
}