import {type JSX} from "react";
import {getAsset} from "../../../public/ts/utilities.ts";

interface Props {
    health: number;
    maxHealth: number;
    textures: { container: string, half: string, full: string };
    reverse?: boolean;
}

interface HeartProps {
    modulo: number;
    index: number;
    textures: { container: string, half: string, full: string };
}

function Heart(props: HeartProps): JSX.Element {
    const container_heart = getAsset({path: props.textures.container});
    const half_heart = getAsset({path: props.textures.half});
    const full_heart = getAsset({path: props.textures.full});

    if (props.modulo == 1) {
        return (
            <div className="heart">
                <img src={container_heart}
                     alt="heart" width="9" height="9"
                     className="heart__container"
                />
                <img src={full_heart}
                     alt="heart" width="9" height="9"
                     className="heart__overlay"
                />
            </div>
        );
    } else if (props.modulo == 0) {
        return (
            <div className="heart">
                <img src={container_heart}
                     alt="heart" width="9" height="9"
                     className="heart__container"
                />
                <img src={half_heart}
                     alt="heart" width="9" height="9"
                     className="heart__overlay"
                />
            </div>
        );
    } else {
        return (
            <div className="heart">
                <img src={container_heart}
                     alt="heart" width="9" height="9"
                     className="heart__container"
                />
            </div>
        );
    }
}

export function Hearts(props: Props): JSX.Element {
    let arr: number[] = [];

    for (let i = 0; i < props.maxHealth; i += 2) {
        if (i < props.health) {
            if ((i - props.health) !== -1) {
                arr.push(1);
            } else {
                arr.push(0);
            }
        } else {
            arr.push(-1);
        }
    }

    if (props.reverse) {
        let arr2: number[] = [];

        for (let i = 1; i <= arr.length; i++) {
            arr2[arr.length - i] = arr[i];
        }

        arr = arr2;
    }

    return (
        <div className="hearts">
            {
                arr.map((modulo, i) =>
                    <Heart textures={props.textures}
                           modulo={modulo} index={i} key={i} />
                )
            }
        </div>
    );
}
