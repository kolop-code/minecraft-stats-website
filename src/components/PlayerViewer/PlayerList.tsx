import React, {type JSX, StrictMode, useEffect, useState} from "react";
import {type PlayerInventories} from "../../../public/ts/types.ts";

import Card from "./Card";
import {Hearts} from "./Hearts";

interface PlayerInventoryProps {
    index: number;
    data: PlayerInventories;
}

interface PlayerItemProps {
    item_name: string;
}

function PlayerItem(props: PlayerItemProps): JSX.Element {

    const src = `${import.meta.env.BASE_URL}imgs/minecraft/item/${props.item_name.toLowerCase()}.png`

    return (
        <img src={src} alt="Item" width="16" height="16" className="player-item"
        style={{left: 8, top: 8}}/>
    );
}

function PlayerInventory(props: PlayerInventoryProps): JSX.Element {
    if (props.index === -1) {
        return (
            <p className="player-viewer__no-player-selected u-center">Please select a player.</p>
        );
    }

    return (
        <>
            <p className="player-viewer__player-name">{props.data.inventories[props.index].display_name}</p>
            <div className="player-viewer__inventory-container">
                <img
                    src={`${import.meta.env.BASE_URL}imgs/minecraft/inventory.png`}
                    width="176" height="90"
                    alt="inventory"
                    className="player-viewer__inventory"
                />
            </div>
            {
                props.data.inventories[props.index].inventory.map((item, i) =>
                    <PlayerItem item_name={item.item_name} key={i} />
                )
            }
            <Hearts health={props.data.inventories[props.index].health} maxHealth={20} />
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
            console.log(minWidth, width, maxWidth)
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
                    <h1 className="player-list__title">Players</h1>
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
