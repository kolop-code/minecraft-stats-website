import {type JSX} from "react";

interface Props {
    bar_type: string;
    progress: number;
}

export function Bar(props: Props): JSX.Element {

    return (
        <div className="bar u-center">
            <img src={`${import.meta.env.BASE_URL}imgs/minecraft/bars/${props.bar_type}/background.png`}
                alt="bar-background" width="182" height="5"
                 className="bar__background"
            />
            <div className="bar__bar-container"
            style={{width: `${props.progress*100}%`}}>
                <img src={`${import.meta.env.BASE_URL}imgs/minecraft/bars/${props.bar_type}/progress.png`}
                     alt="bar-background" width="182" height="5"
                     className="bar__bar"
                />
            </div>
        </div>
    );
}