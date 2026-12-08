import React, {type JSX, StrictMode, useEffect, useState} from "react";
import {type PlayerInventories} from "../../../public/ts/types.ts";

import Card from "./Card";
import {PlayerViewer} from "./PlayerViewer.tsx";
import {useMinecraftSocket} from "../../../public/ts/useMinecraftSocket.ts";

function PlayerList(): JSX.Element {

    const [data, setData] = useState<PlayerInventories>({inventories: []});
    const [width, setWidth] = useState(0);
    const [minWidth, setMinWidth] = useState(0);
    const [maxWidth, setMaxWidth] = useState(0);
    const [selectedIndex, setSelectedIndex] = useState(-1);

    const {
        players,
        connected
    } = useMinecraftSocket();

    useEffect(() => {
        setWidth(window.innerWidth / 2);
        setMinWidth(window.innerWidth * 0.25);
        setMaxWidth(window.innerWidth * 0.75);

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
                            players.map((player, i) =>
                                <Card
                                    health={player.health}
                                    hunger={player.hunger}
                                    ip_address={player.ip_address}
                                    key={player.uuid}
                                    player_name={player.name}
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
                    {/*<PlayerViewer data={data} index={selectedIndex}/>*/}
                </div>
            </div>
        </StrictMode>
    );
}

export default PlayerList;
