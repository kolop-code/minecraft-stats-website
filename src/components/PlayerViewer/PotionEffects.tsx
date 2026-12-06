import {useEffect, useRef, useState} from "react";
import {getMinecraftTexture} from "../../../public/ts/minecraftRenderer.ts";
import {getStringTime} from "../../../public/ts/utilities.ts";


interface Props {
    potion_name: {
        type: string;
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
        potion_name,
        scale,
        setPotionEffectsWidth
    }: Props) {

    const [textureBg, setTextureBg] = useState<string>();

    const textureArray: Texture[] = [];

    for (const texture of potion_name) {
        textureArray.push({
            name: texture.type,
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

        let cancelledBg = false;

        getMinecraftTexture("textures/gui/sprites/hud/effect_background.png")
            .then(url => {
                if (!cancelledBg)
                    setTextureBg(url);
            });

        return () => {
            textureArray.map((texture: Texture) => {
                texture.cancelled = true;
            })
            cancelledBg = true;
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
                            <img src={textureBg} alt={`${texture.name}-bg`} className="potion-effect__bg"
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