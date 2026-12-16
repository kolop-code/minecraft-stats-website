import React, {useEffect, useRef, useState} from "react";
import {getMinecraftTexture} from "../../../public/ts/minecraftRenderer.ts";
import {getAsset, getStringTime} from "../../../public/ts/utilities.ts";


interface Props {
    potion: {
        potion_type: string;
        amplifier: number;
        duration: number;
    }[];
    scale: number;
    setPotionEffectsWidth: (width: number) => void;
}

interface Texture {
    name: string;
    texture: [string | undefined, React.Dispatch<React.SetStateAction<string | undefined>>],
    cancelled: boolean
    duration: number;
}

export default function PotionEffects(
    {
        potion,
        scale,
        setPotionEffectsWidth
    }: Props) {

    const potion_bg = getAsset({path: "textures/gui/sprites/hud/effect_background.png"})

    const textureArray: Texture[] = [];

    for (const texture of potion) {
        textureArray.push({
            name: texture.potion_type,
            texture: useState<string>(),
            cancelled: false,
            duration: texture.duration,
        })
    }

    textureArray.sort((a, b) => b.duration - a.duration)

    const element = useRef(null);

    useEffect(() => {
        textureArray.map((texture: Texture) => {
            const file_name = texture.name.split(".").at(-1);
            getMinecraftTexture(`textures/mob_effect/${file_name}.png`)
                .then(url => {
                    if (!texture.cancelled) texture.texture[1](url);
                })
        })

        return () => {
            textureArray.map((texture: Texture) => {
                texture.cancelled = true;
            })
        };
    })

    useEffect(() => {
        const observer = new ResizeObserver(entries => {
            const {width, height} = entries[0].contentRect;

            setPotionEffectsWidth(width);
        })

        if (element.current) {
            observer.observe(element.current);
        }

        return () => {
            observer.disconnect();
        }
    })

    return (
        <div ref={element} className="potion-effect__container">
            {
                textureArray.map((texture: Texture, index: number) =>
                    <div className="potion-effect" style={{height: scale * 24}} key={index}>
                        <div className="potion-effect__icons" style={{width: scale * 24, height: scale * 24}}>
                            <img src={potion_bg} alt={`${texture.name}-bg`} className="potion-effect__bg"
                                 width="24" height="24" style={
                                                            {
                                                                width: scale * 24,
                                                                height: scale * 24
                                                            }
                                                        }/>
                            <img src={texture.texture[0]} alt={texture.name} className="potion-effect__icon"
                                 width="18" height="18" style={
                                                            {
                                                                left: (scale * 6) / 2,
                                                                top: (scale * 6) / 2,
                                                                width: scale * 18,
                                                                height: scale * 18
                                                            }
                                                        }/>
                        </div>
                        <p className="potion-effect__time mc-text u-center" style={{left: scale * 24}}>{getStringTime(texture.duration)}</p>
                    </div>
                )
            }
        </div>
    );
}