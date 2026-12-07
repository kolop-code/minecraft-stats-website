import {type JSX} from "react";
import {getAsset} from "../../../public/ts/utilities.ts";

interface Props {
    bar_type: string;
    progress: number;
}

export function Bar(props: Props): JSX.Element {
    const bar_background = getAsset({path: "textures/gui/sprites/hud/experience_bar_background.png"})
    const bar_progress = getAsset({path: "textures/gui/sprites/hud/experience_bar_progress.png"})

    return (
        <div className="bar u-center">
            <img src={bar_background}
                alt="bar-background" width="182" height="5"
                 className="bar__background"
            />
            <div className="bar__bar-container"
            style={{width: `${props.progress*100}%`}}>
                <img src={bar_progress}
                     alt="bar-background" width="182" height="5"
                     className="bar__bar"
                />
            </div>
        </div>
    );
}