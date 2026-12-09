import React, {type JSX, StrictMode, useEffect, useState} from "react";
import {type PlayerInventories} from "../../../public/ts/types.ts";

import Card from "./Card";
import {PlayerViewer} from "./PlayerViewer.tsx";
import {useMinecraftSocket} from "../../../public/ts/useMinecraftSocket.ts";

function PlayerList(): JSX.Element {

    const [width, setWidth] = useState(0);
    const [minWidth, setMinWidth] = useState(0);
    const [maxWidth, setMaxWidth] = useState(0);
    const [selectedUuid, setSelectedUuid] = useState<string | null>(null);

    const {
        playersList,
        playerDetails,
        connected
    } = useMinecraftSocket(selectedUuid);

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
                    <div className="player-list__head">
                        <h2 className="player-list__title">Players</h2>
                        {connected && <p className="player-list__connection-state">{`Connected`}</p>}
                        {!connected && <p className="player-list__connection-state">{`Reconnecting`}</p>}
                    </div>
                    <search>
                        <form onSubmit={submitSearch}>
                            <label htmlFor="player-list__search" className="player-list__search" />
                            <input type="search" placeholder="Find a player..." id="player-list__search" />
                        </form>
                    </search>
                    <ul className="player-list__list">
                        {
                            playersList.map((player, i) =>
                                <Card
                                    health={player.health}
                                    hunger={player.hunger}
                                    ip_address={player.ip_address}
                                    key={player.uuid}
                                    player_name={player.name}
                                    uuid={player.uuid}
                                    is_online={player.is_online}
                                    index={i}
                                    setUuid={setSelectedUuid}
                                />
                            )
                        }
                    </ul>
                </div>
                <div className="player__resize-handle"
                     onPointerDown={startResize}/>
                <div className="player-viewer">
                    <PlayerViewer player={playerDetails}/>
                </div>
            </div>
        </StrictMode>
    );
}

export default PlayerList;
