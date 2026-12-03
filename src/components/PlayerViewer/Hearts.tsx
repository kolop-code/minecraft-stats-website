import {type JSX} from "react";

interface Props {
    health: number;
    maxHealth: number;
    where: string;
    reverse?: boolean;
}

interface HeartProps {
    modulo: number;
    index: number;
    where: string;
}

function Heart(props: HeartProps): JSX.Element {
    if (props.modulo == 1) {
        return (
            <div className="heart">
                <img src={`${import.meta.env.BASE_URL}imgs/minecraft/${props.where}/container.png`}
                     alt="heart" width="9" height="9"
                     className="heart__container"
                />
                <img src={`${import.meta.env.BASE_URL}imgs/minecraft/${props.where}/full.png`}
                     alt="heart" width="9" height="9"
                     className="heart__overlay"
                />
            </div>
        );
    } else if (props.modulo == 0) {
        return (
            <div className="heart">
                <img src={`${import.meta.env.BASE_URL}imgs/minecraft/${props.where}/container.png`}
                     alt="heart" width="9" height="9"
                     className="heart__container"
                />
                <img src={`${import.meta.env.BASE_URL}imgs/minecraft/${props.where}/half.png`}
                     alt="heart" width="9" height="9"
                     className="heart__overlay"
                />
            </div>
        );
    } else {
        return (
            <div className="heart">
                <img src={`${import.meta.env.BASE_URL}imgs/minecraft/${props.where}/container.png`}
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
                    <Heart where={props.where} modulo={modulo} index={i} key={i} />
                )
            }
        </div>
    );
}
