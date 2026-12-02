import {type JSX} from "react";

interface Props {
    player_name: string,
    uuid: string,
    is_online: boolean
}

export default function Card(props: Props): JSX.Element {


    return (
        <li className="card" key={props.uuid}>
            <p className="card__player-name">{props.player_name}</p>
            <p className={props.is_online ?
                "card__is-online card__is-online--online"
                :
                "card__is-online card__is-online"}>
                {props.is_online ? "online" : "offline"}
            </p>
        </li>
    );
}
