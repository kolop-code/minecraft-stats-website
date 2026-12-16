import Card from "./Card.tsx";
import type {PlayerList} from "../../../public/ts/useMinecraftSocket.ts";
import React, {type Dispatch, Fragment, type SetStateAction, useEffect, useRef, useState} from "react";
import {getPreferencies} from "../../../public/ts/utilities.ts";

export interface Tab {
    name: string;
    width: [number, Dispatch<SetStateAction<number>>];
}

export function ListContainer({
                                  playersList,
                                  setSelectedUuid
                              }: {
    playersList: PlayerList | undefined;
    setSelectedUuid: (uid: string) => void;
}) {
    const MIN_WIDTH = 25;

    const headerRef = useRef(null);

    const [headerWidth, setHeaderWidth] = useState(0);

    const list = ["name", "status", "ip", "health", "hunger"];
    const sizes: Tab[] = [];

    const [savedPreferences, setSavedPreferencies] = getPreferencies<number[]>("list_sizes", []);
    let i = 0;
    for (let item of list) {
        sizes.push({
            name: item,
            width: useState<number>(50)
        })
        i++;
    }

    //TODO: Fix saving of preferencies
    useEffect(() => {
        for (let i = 0; i < savedPreferences.length; i++) {
            sizes.at(i)?.width[1](savedPreferences[1]);
        }
    }, [])

    useEffect(() => {
        const observer = new ResizeObserver(entries => {
            const {width, height} = entries[0].contentRect;

            setHeaderWidth(width);
        })

        if (headerRef.current) observer.observe(headerRef.current);



        return () => {
            observer.disconnect();
        }
    })

    const resizeTabs = (e: React.PointerEvent, tab: number) => {
        e.preventDefault();
        const startX = e.clientX
        const startWidth = sizes.at(tab)?.width[0];

        const onMove = (e: PointerEvent) => {
            if (startWidth) {
                const newWidth = Math.max(MIN_WIDTH, startWidth + (e.clientX - startX));

                sizes.at(tab)?.width[1](newWidth);
            }
        }

        const onUp = () => {
            let p: number[] = [];
            for (let item of sizes) {
                p.push(item.width[0])
            }
            setSavedPreferencies(p);

            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
        }

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
    }

    return (
        <>
            <div className="list__container">
                <ul ref={headerRef} className="list__header">
                    {
                        sizes.map((item, i) =>
                            <Fragment key={i}>
                                <li className="mc-text"
                                    style={
                                        {
                                            width: item.width[0]
                                        }
                                    }>
                                    {item.name}
                                </li>
                                <span className="list__resize-handle" onPointerDown={(e) => resizeTabs(e, i)}/>
                            </Fragment>
                        )
                    }
                </ul>
            </div>
            <ul className="list__list">
                {
                    playersList?.map((player, i) =>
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
                            tab_sizes={sizes}
                        />
                    )
                }
            </ul>
        </>
    );
}