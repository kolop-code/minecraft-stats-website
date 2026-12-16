import {type JSX, useEffect, useState} from "react";
import {getMinecraftTexture} from "../../../public/ts/minecraftRenderer.ts";
import type {Tab} from "./ListContainer.tsx";

interface Props {
    player_name: string,
    uuid: string,
    ip_address: string,
    is_online: boolean,
    health: number,
    hunger: number,
    index: number,
    setUuid: (uuid: string) => void,
    tab_sizes: Tab[]
}

export default function Card(props: Props): JSX.Element {

    return (
        <li className="card" key={props.uuid} onClick={(event) => props.setUuid(props.uuid)}>
            <ul className="card__list">
                <li key={1} className="card__player-name mc-text"
                    style={{width: props.tab_sizes.at(0)?.width[0]}}>{props.player_name}</li>
                <li key={2} className={props.is_online ?
                    "card__is-online card__is-online--online mc-text"
                    :
                    "card__is-online card__is-online--offline mc-text"}
                    style={{width: props.tab_sizes.at(1)?.width[0]}}>
                    {props.is_online ? "online" : "offline"}
                </li>
                <li key={3} className="card__player-ip mc-text"
                    style={{width: props.tab_sizes.at(2)?.width[0]}}>{props.ip_address}</li>
                <Icon img1={{tex: "textures/gui/sprites/hud/heart/container.png", width: 9, height: 9}}
                      img2={{tex: "textures/gui/sprites/hud/heart/full.png", width: 9, height: 9}}
                      text={`×${props.health}`}
                      width={props.tab_sizes.at(3)?.width[0]}
                      key={4}/>
                <Icon img1={{tex: "textures/gui/sprites/hud/food_empty.png", width: 9, height: 9}}
                      img2={{tex: "textures/gui/sprites/hud/food_full.png", width: 9, height: 9}}
                      text={`×${props.hunger}`}
                      width={props.tab_sizes.at(4)?.width[0]}
                      key={5}/>
            </ul>
        </li>
    );
}

function Icon({
                  img1,
                  img2,
                  text,
                  width
              }: {
    img1: { tex: string, width: number; height: number };
    img2: { tex: string, width: number; height: number };
    text: string;
    width: number | undefined;
}) {

    const [tex1, setTex1] = useState<string>();
    const [tex2, setTex2] = useState<string>();

    useEffect(() => {
        let tex1Cancelled = false;
        let tex2Cancelled = false;

        getMinecraftTexture(img1.tex)
            .then((url) => {
                if (!tex1Cancelled) setTex1(url);
            })

        getMinecraftTexture(img2.tex)
            .then((url) => {
                if (!tex2Cancelled) setTex2(url);
            })

        return () => {
            tex1Cancelled = true;
            tex2Cancelled = true;
        };
    })

    return (
        <li key={4} className="icon__container" style={{width: width}}>
            <div className="icon__icons">
                <img src={tex1} alt="img1" width="9" height="9"/>
                <img src={tex2} alt="img2" width="9" height="9"/>
            </div>
            <p className="icon__text mc-text">{text}</p>
        </li>
    )
}
