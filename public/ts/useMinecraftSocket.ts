import {z} from "astro/zod";
import {useEffect, useRef, useState} from "react";

const PlayerListScheme = z.array(
    z.object({
        name: z.string(),
        ip_address: z.string(),
        is_online: z.boolean(),
        health: z.number(),
        hunger: z.number(),
        uuid: z.string()
    })
)

const PlayerDetailsScheme = z.object({

})

export type PlayerList = z.infer<typeof PlayerListScheme>;

type ServerMessage = {
    type: "players_snapshot" | "players_update",
    players: PlayerList
} | {
    type: "player_snapshot" | "player_update",
}

const WS_URL = "ws://127.0.0.1:8080";

export function useMinecraftSocket() {

    const socketRef = useRef<WebSocket | null>(null);

    const [players, setPlayers] = useState<PlayerList>([]);

    const [connected, setConnected] = useState(false);


    // Establish WebSocket connection
    useEffect(() => {

        const socket = new WebSocket(WS_URL);

        socketRef.current = socket;

        socket.addEventListener("open", () => {
            setConnected(true);
            socket.send(JSON.stringify({
                type: "subscribe_players"
            }));
        });

        socket.addEventListener("message", (event) => {

            const message = JSON.parse(event.data) as ServerMessage;

            switch (message.type) {

                case "players_snapshot":
                case "players_update":
                    setPlayers(message.players);
                    break;
            }
        });

        socket.addEventListener("close", () => {
            setConnected(false);
        });

        return () => {
            socket.close();
            socketRef.current = null;
        };

    }, []);

    return {
        players,
        connected
    };
}