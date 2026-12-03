import {type JSX} from "react";

interface Props {
    bar_type: string;
}

export function Bar(props: Props): JSX.Element {

    return (
        <div className="bar">
            <img src={`${import.meta.env.BASE_URL}imgs/minecraft/bars/${props.bar_type}/background.png`}
                alt="bar-background" width="182" height="5"
            />
        </div>
    );
}