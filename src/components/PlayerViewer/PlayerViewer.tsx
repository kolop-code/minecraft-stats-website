import {type JSX, useEffect, useRef, useState} from "react";
import type {PlayerInventories} from "../../../public/ts/types.ts";


import {Hearts} from "./Hearts";
import {Bar} from "./Bar.tsx";
import PotionEffects from "./PotionEffects.tsx";
import {PlayerItem} from "./PlayerItem.tsx";
import type {PlayerDetails} from "../../../public/ts/useMinecraftSocket.ts";

export function PlayerViewer({
                                 player
                             }: {
    player: PlayerDetails | null
}): JSX.Element {
    if (player === null || player === undefined) {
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
                <p className="player-viewer__player-name mc-text">
                    {player.money !== undefined ? `${player.name} - ` : player.name}
                    {player.money !== undefined && <span className={player.money >= 0 ? "player-viewer__money mc-text"
                        : "player-viewer__money player-viewer__money--subzero mc-text"}>
                        {`$${player.money.toLocaleString("en-us")}`}</span>}
                </p>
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
                { /*TODO: When dynamically updated, it creates multiple instances of same items and it messes with inventory*/
                    player.inventory.map((item, i) =>
                        <PlayerItem position={item.position}
                                    oversize={oversize - potionEffectsWidth - 25}
                                    item_name={item.item_name}
                                    quantity={item.quantity}
                                    key={item.position} scale={scale}
                        />
                    )
                }
                <PotionEffects scale={scale} setPotionEffectsWidth={setPotionEffectsWidth}
                               potion={player.potions}/>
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