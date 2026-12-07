import React, {type FormEvent, type JSX, StrictMode, useEffect, useRef, useState} from "react";
import {type PlayerInventories} from "../../../public/ts/types.ts";

import Card from "./Card";
import {Hearts} from "./Hearts";
import {Bar} from "./Bar.tsx";
import {PlayerCharacter} from "./PlayerCharacter.tsx";
import MinecraftItem from "./MinecraftItem.tsx";
import PotionEffects from "./PotionEffects.tsx";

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

function PlayerViewer(props: PlayerInventoryProps): JSX.Element {
    if (props.index === -1) {
        return (
            <p className="player-viewer__no-player-selected u-center">Please select a player.</p>
        );
    }

    const [scale, setScale] = useState(0);
    const [oversize, setOversize] = useState(0);
    const [potionEffectsWidth, setPotionEffectsWidth] = useState(0);
    const [inventoryHeight, setInventoryHeight] = useState(0);

    const inventory_base_width = 216;
    const img_element = useRef(null);
    const container_element = useRef(null);

    const player = props.data.inventories[props.index];
    const playtime_string = `${String(Math.floor(player.play_time / 72_000)).padStart(3, "0")}:${String(Math.floor(player.play_time / 1_200) % 60).padStart(2, "0")}:${String(Math.floor(player.play_time / 20) % 60).padStart(2, "0")}`;

    useEffect(() => {
        const observer1 = new ResizeObserver(entries => {
            const {width, height} = entries[0].contentRect;

            setInventoryHeight(height);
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
            <div className="player-viewer__head">
                <p className="player-viewer__player-name mc-text">{`${player.display_name}`}</p>
                <p className="player-viewer__player-uuid mc-text">{`uuid: ${player.uuid}`}</p>
                <p className="player-viewer__player-ip mc-text">{`ip: ${player.ip_address}`}</p>
            </div>
            <p className={player.is_online ?
                "player-viewer__is-online mc-text player-viewer__is-online--online"
                :
                "player-viewer__is-online mc-text player-viewer__is-online--offline"
            }>
                {player.is_online ? "online" : "offline"}
            </p>
            <div className="player-viewer__inventory-container" ref={container_element}
            style={{gap: "25px", maxHeight: inventoryHeight}}>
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
                                    oversize={oversize - potionEffectsWidth - 25}
                                    item_name={item.item_name}
                                    quantity={item.quantity}
                                    key={i} scale={scale}
                        />
                    )
                }
                <PotionEffects scale={scale} setPotionEffectsWidth={setPotionEffectsWidth} potion_name={player.potion_effects} />
            </div>
            <div className="player-viewer__bars">
                <Hearts textures={{
                    container: "textures/gui/sprites/hud/heart/container.png",
                    half: "textures/gui/sprites/hud/heart/half.png",
                    full: "textures/gui/sprites/hud/heart/full.png"
                }}
                        health={player.health} maxHealth={20}/>
                <p className="bars__level mc-text">{player.exp.level}</p>
                <Hearts textures={{
                    container: "textures/gui/sprites/hud/food_empty.png",
                    half: "textures/gui/sprites/hud/food_half.png",
                    full: "textures/gui/sprites/hud/food_full.png"
                }} health={player.hunger} maxHealth={20} reverse={true}/>
            </div>
            <Bar progress={player.exp.exp} bar_type="exp"/>
            {/*<div className="player-viewer__equipment">*/}
            {/*    <div className="equipment__container" style={{width: scale * 32}}><img*/}
            {/*        src={`${import.meta.env.BASE_URL}imgs/minecraft/equipment_inventory.png`} alt="equimpment"*/}
            {/*        className="equipment"/></div>*/}
            {/*    <PlayerCharacter width={250} height={400} model={player.skin_data.model}*/}
            {/*                     skin_url={player.skin_data.skin} cape_url={player.skin_data.cape}/>*/}
            {/*    <div className="offhand__container" style={{width: scale * 32}}><img*/}
            {/*        src={`${import.meta.env.BASE_URL}imgs/minecraft/offhand_inventory.png`} alt="offhand"*/}
            {/*        className="offhand"/></div>*/}
            {/*</div>*/}
            <div className="player-viewer__grid">
                <div className="player-viewer__grid-container">
                    <p className="player-viewer__grid-name mc-text">Location:</p>
                    <p className="player-viewer__grid-value mc-text">{`(${player.location.x}, ${player.location.y}, ${player.location.z})`}</p>
                </div>
                <div className="player-viewer__grid-container">
                    <p className="player-viewer__grid-name mc-text">World:</p>
                    <p className="player-viewer__grid-value mc-text">{`${player.location.world}`}</p>
                </div>
                <div className="player-viewer__grid-container">
                    <p className="player-viewer__grid-name mc-text">Playtime:</p>
                    <p className="player-viewer__grid-value mc-text">{playtime_string}</p>
                </div>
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

    function submitSearch(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
    }

    return (
        <StrictMode>
            <div className="player__container">
                <div className="player-list"
                     style={{width}}
                >
                    <h2 className="player-list__title">Players</h2>
                    <search>
                        <form onSubmit={submitSearch}>
                            <label htmlFor="player-list__search" className="player-list__search" />
                            <input type="search" placeholder="Find a player..." id="player-list__search" />
                        </form>
                    </search>
                    <ul className="player-list__list">
                        {
                            data.inventories.map((player, i) =>
                                <Card
                                    health={player.health}
                                    hunger={player.hunger}
                                    ip_address={player.ip_address}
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
                    <PlayerViewer data={data} index={selectedIndex}/>
                </div>
            </div>
        </StrictMode>
    );
}

export default PlayerList;
