import React, {type JSX, StrictMode, useEffect, useRef, useState} from "react";
import {type PlayerInventories} from "../../../public/ts/types.ts";

import Card from "./Card";
import {Hearts} from "./Hearts";

interface PlayerInventoryProps {
    index: number;
    data: PlayerInventories;
}

interface PlayerItemProps {
    item_name: string;
    position: number;
    quantity: number;
    scale: number;
    oversize: number;
}

function PlayerItem(props: PlayerItemProps): JSX.Element {

    const offset_1 = 8 * props.scale;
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
    }

    const src = `${import.meta.env.BASE_URL}imgs/minecraft/item/${props.item_name.toLowerCase()}.png`

    return (
        <>
            <img src={src} alt="Item" width="16" height="16" className="player-item"
                 style={
                     {
                         left: offset_1 + Math.floor(props.oversize / 2) + position.x,
                         top: offset_1 + position.y,
                         width: size,
                         height: size,
                     }
                 }/>
            {
                (props.quantity > 1 && <p
                    className="player-item__quantity mc-text"
                    style={
                        {
                            width: size / 2,
                            height: size / 2,
                            left: offset_1 + Math.floor(props.oversize / 2) + position.x + size / 2,
                            top: offset_1 + position.y + size / 2,
                            fontSize: size / 3
                        }}
                >
                    {props.quantity}
                </p>)
            }
        </>
    );
}

function PlayerInventory(props: PlayerInventoryProps): JSX.Element {
    if (props.index === -1) {
        return (
            <p className="player-viewer__no-player-selected u-center">Please select a player.</p>
        );
    }

    const [scale, setScale] = useState(0);
    const [oversize, setOversize] = useState(0);

    const inventory_base_width = 176;
    const img_element = useRef(null);
    const container_element = useRef(null);

    const player = props.data.inventories[props.index];

    useEffect(() => {
        const observer1 = new ResizeObserver(entries => {
            const {width, height} = entries[0].contentRect;

            setScale(width / inventory_base_width);
        })

        const observer2 = new ResizeObserver(entries => {
            const {width, height} = entries[0].contentRect;

            setOversize(Math.max(0, width - 600))
        })

        if (img_element.current) {
            observer1.observe(img_element.current);
        }

        if (container_element.current) {
            observer2.observe(container_element.current);
        }

        return () => {
            observer1.disconnect();
            observer2.disconnect();
        }
    })

    return (
        <>
            <p className="player-viewer__player-name mc-text">{player.display_name}</p>
            <p className={player.is_online ?
                "player-viewer__is-online mc-text player-viewer__is-online--online"
                :
                "player-viewer__is-online mc-text player-viewer__is-online--offline"
            }>
                {player.is_online ? "online" : "offline"}
            </p>
            <div className="player-viewer__inventory-container" ref={container_element}>
                <img
                    src={`${import.meta.env.BASE_URL}imgs/minecraft/inventory.png`}
                    width={inventory_base_width} height="90"
                    alt="inventory"
                    className="player-viewer__inventory"
                    ref={img_element}
                />
                {
                    player.inventory.map((item, i) =>
                        <PlayerItem position={item.position}
                                    oversize={oversize}
                                    item_name={item.item_name}
                                    quantity={item.quantity}
                                    key={i} scale={scale}
                        />
                    )
                }
            </div>
            <div className="player-viewer__bars">
                <Hearts where="hearts" health={player.health} maxHealth={20}/>
                <p className="bars__level mc-text">{player.exp.level}</p>
                <Hearts where="hunger" health={player.hunger} maxHealth={20} reverse={true}/>
            </div>
        </>
    );
}

function PlayerList(): JSX.Element {

    const [data, setData] = useState<PlayerInventories>({inventories: []});
    const [width, setWidth] = useState(0);
    const [minWidth, setMinWidth] = useState(0);
    const [maxWidth, setMaxWidth] = useState(0);
    const [selectedIndex, setSelectedIndex] = useState(-1);

    useEffect(() => {
        setWidth(window.innerWidth / 2);
        setMinWidth(window.innerWidth * 0.25);
        setMaxWidth(window.innerWidth * 0.75);

        async function fetchData() {
            const response = await fetch("http://localhost:8080/api/player-inventories");

            const result: PlayerInventories = await response.json();
            setData(result);
            console.log(result);
        }

        fetchData();

        const onResize = () => {
            setMinWidth(window.innerWidth * 0.25);
            setMaxWidth(window.innerWidth * 0.75);
        }

        window.addEventListener("resize", onResize);

        return () => {
            window.removeEventListener("resize", onResize);
        }
    }, []);

    const startResize = (e: React.PointerEvent) => {
        e.preventDefault();

        const startX = e.clientX;
        const startWidth = width;

        const onMove = (e: PointerEvent) => {
            const newWidth = startWidth + (e.clientX - startX) * 2;

            setWidth(Math.max(minWidth, Math.min(newWidth, maxWidth * 2)));
        }

        const onUp = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
        }

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
    }

    return (
        <StrictMode>
            <div className="player__container">
                <div className="player-list"
                     style={{width}}
                >
                    <h2 className="player-list__title">Players</h2>
                    <ul className="player-list__list">
                        {
                            data.inventories.map((player, i) =>
                                <Card
                                    key={player.uuid}
                                    player_name={player.display_name}
                                    uuid={player.uuid}
                                    is_online={player.is_online}
                                    index={i}
                                    setIndex={setSelectedIndex}
                                />
                            )
                        }
                    </ul>
                </div>
                <div className="player__resize-handle"
                     onPointerDown={startResize}/>
                <div className="player-viewer">
                    <PlayerInventory data={data} index={selectedIndex}/>
                </div>
            </div>
        </StrictMode>
    );
}

export default PlayerList;
