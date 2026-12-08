import React, {type JSX, useEffect, useState} from "react";
import MinecraftItem from "./MinecraftItem.tsx";

interface PlayerItemProps {
    item_name: string;
    position: number;
    quantity: number;
    scale: number;
    oversize: number;
}

export function PlayerItem(props: PlayerItemProps): JSX.Element {
    const offset_1 = 48 * props.scale;
    const offset_2 = 4 * props.scale;
    const size = 16 * props.scale;
    const gap = 2 * props.scale;

    let position = {x: 0, y: 0};

    if (props.position < 36) {
        const row = Math.floor((props.position - 9) / 9);
        const column = props.position % 9;

        position.x = column * (size + gap);

        if (props.position < 9) {
            position.y = 3 * (size + gap) + offset_2;
        } else {
            position.y = row * (size + gap);
        }
    } else if (props.position >= 36 && props.position < 40) {
        const row = Math.floor((props.position - 36) / 2);
        const column = props.position % 2;

        position.x = column * (size + gap) - (40 * props.scale);
        position.y = row * (size + gap);
    } else {
        position.y = 3 * (size + gap) + offset_2;
        position.x = -31 * props.scale;
    }

    return (
        <>
            <MinecraftItem x={offset_1 + Math.max(0, Math.floor(props.oversize / 2)) + position.x}
                           y={(8 * props.scale) + position.y}
                           id={props.item_name.toLowerCase()} size={size}/>
            {
                (props.quantity > 1 && <p
                    className="player-item__quantity mc-text"
                    style={
                        {
                            width: size / 2,
                            height: size / 2,
                            left: offset_1 + Math.max(0, Math.floor(props.oversize / 2)) + position.x + size / 2,
                            top: (8 * props.scale) + position.y + size / 2,
                            fontSize: size / 3
                        }}
                >
                    {props.quantity}
                </p>)
            }
        </>
    );
}