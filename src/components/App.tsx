import {type JSX, StrictMode, useState} from "react";
import {PlayerList} from "./PlayerViewer/PlayerList.tsx";
import {Authentication} from "./Authentication.tsx";
import {useMinecraftSocket} from "../../public/ts/useMinecraftSocket.ts";


export function App(): JSX.Element {
    const [authenticated, setAuthenticated] = useState(false);
    const [passwd, setPasswd] = useState("");
    const [domain, setDomain] = useState("");
    const [selectedUuid, setSelectedUuid] = useState<string | null>(null);

    const {
        playersList,
        playerDetails,
        connected,
        login
    } = useMinecraftSocket({uuid: selectedUuid, setAuthenticated: setAuthenticated});

    if (authenticated) {
        return (
            <StrictMode>
                <PlayerList connected={connected}
                            playersList={playersList}
                            playerDetails={playerDetails}
                            setSelectedUuid={setSelectedUuid}
                />
            </StrictMode>
        );
    }
    return (
        <StrictMode>
            <Authentication passwd={passwd}
                            setPasswd={setPasswd}
                            domain={domain}
                            setDomain={setDomain}
                            login={login}
            />
        </StrictMode>
    );
}