import React, {type JSX, useEffect, useState} from "react";

import {PlayerViewer} from "./PlayerViewer.tsx";
import {type PlayerDetails, type PlayerList} from "../../../public/ts/useMinecraftSocket.ts";
import {ListContainer} from "./ListContainer.tsx";

export function PlayerList({
                               connected,
                               playersList,
                               playerDetails,
                               setSelectedUuid,
                           }: {
    connected: boolean;
    playersList: PlayerList | undefined;
    playerDetails: PlayerDetails | null;
    setSelectedUuid: (uid: string) => void;
}): JSX.Element {

    const [width, setWidth] = useState(0);
    const [minWidth, setMinWidth] = useState(0);
    const [maxWidth, setMaxWidth] = useState(0);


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
                        <label htmlFor="player-list__search" className="player-list__search"/>
                        <input type="search" placeholder="Find a player..." id="player-list__search"/>
                    </form>
                </search>

                <ListContainer playersList={playersList} setSelectedUuid={setSelectedUuid}/>
            </div>
            <div className="player__resize-handle"
                 onPointerDown={startResize}/>
            <div className="player-viewer">
                <PlayerViewer player={playerDetails}/>
            </div>
        </div>
    );
}

export default PlayerList;
