import {type JSX} from "react";

interface Props {
    health: number;
    maxHealth: number;
}

interface HeartProps {
    modulo: number;
    index: number;
}

function Heart(props: HeartProps): JSX.Element {
    if (props.modulo == 1) {
        return (
            <div className="heart">
                <img src={`${import.meta.env.BASE_URL}imgs/minecraft/hearts/container.png`}
                     alt="heart" width="9" height="9"
                     className="heart__container"
                />
                <img src={`${import.meta.env.BASE_URL}imgs/minecraft/hearts/full.png`}
                     alt="heart" width="9" height="9"
                     className="heart__overlay"
                />
            </div>
        );
    } else if (props.modulo == 0) {
        return (
            <div className="heart">
                <img src={`${import.meta.env.BASE_URL}imgs/minecraft/hearts/container.png`}
                     alt="heart" width="9" height="9"
                     className="heart__container"
                />
                <img src={`${import.meta.env.BASE_URL}imgs/minecraft/hearts/half.png`}
                     alt="heart" width="9" height="9"
                     className="heart__overlay"
                />
            </div>
        );
    } else {
        return (
            <div className="heart">
                <img src={`${import.meta.env.BASE_URL}imgs/minecraft/hearts/container.png`}
                     alt="heart" width="9" height="9"
                     className="heart__container"
                />
            </div>
        );
    }
}

export function Hearts(props: Props): JSX.Element {
    const arr: number[] = [];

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

    return (
        <div className="hearts">
            {
                arr.map((modulo, i) =>
                    <Heart modulo={modulo} index={i} key={i} />
                )
            }
        </div>
    );
}
