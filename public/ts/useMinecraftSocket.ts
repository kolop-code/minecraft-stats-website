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
    name: z.string(),
    uuid: z.string(),
    ip_address: z.string(),
    is_online: z.boolean(),
    health: z.number(),
    hunger: z.number(),
    play_time: z.number(),
    money: z.number().optional(),
    inventory: z.array(
        z.object({
            item_name: z.string(),
            position: z.number(),
            quantity: z.number(),
            enchantments: z.array(
                z.object({
                    enchant: z.string(),
                    level: z.number()
                })
            )
        })
    ),
    exp: z.object({
        exp: z.number(),
        level: z.number()
    }),
    location: z.object({
        x: z.number(),
        y: z.number(),
        z: z.number(),
        chunk_x: z.number(),
        chunk_z: z.number(),
        world: z.string()
    }),
    potions: z.array(
        z.object({
            potion_type: z.string(),
            duration: z.number(),
            amplifier: z.number()
        })
    )
})

export type PlayerList = z.infer<typeof PlayerListScheme>;
export type PlayerDetails = z.infer<typeof PlayerDetailsScheme>;

type ServerMessage = {
    type: "players_snapshot" | "players_update",
    players: PlayerList
} | {
    type: "player_snapshot" | "player_update",
    data: PlayerDetails
}

const WS_URL = "ws://127.0.0.1:8080";

export function useMinecraftSocket(uuid: string | null) {

    const socketRef = useRef<WebSocket | null>(null);
    const uuidRef = useRef(uuid);

    const [playersList, setPlayersList] = useState<PlayerList>([]);
    const [playerDetails, setPlayerDetails] = useState<PlayerDetails | null>(null);

    const [connected, setConnected] = useState(false);

    useEffect(() => {
        uuidRef.current = uuid;

        const socket = socketRef.current;

        if (!socket || socket.readyState !== WebSocket.OPEN) {
            return;
        }

        if (uuid) {
            socket.send(JSON.stringify({
                type: "watch_player",
                uuid: uuid
            }));
        } else {
            socket.send(JSON.stringify({
                type: "unwatch_player"
            }));
        }
    }, [uuid])

    // Establish WebSocket connection
    useEffect(() => {
        let socket: WebSocket | null = null;
        let reconnectTimer: ReturnType<typeof setTimeout>;
        let reconnectAttempts = 0;
        let shouldReconnect = true;

        const connect = () => {
            if (!shouldReconnect) return;

            socket = new WebSocket(WS_URL);
            socketRef.current = socket;

            socket.addEventListener("open", () => {
                reconnectAttempts = 0;
                setConnected(true);
                socket?.send(JSON.stringify({
                    type: "subscribe_players"
                }));
                const uuid = uuidRef.current;
                if (uuid) {
                    socket?.send(JSON.stringify({
                        type: "watch_player",
                        uuid: uuid
                    }))
                }
            });

            socket.addEventListener("message", (event) => {

                const message = JSON.parse(event.data) as ServerMessage;

                switch (message.type) {

                    case "players_snapshot":
                        setPlayersList(message.players);
                        break
                    case "players_update":
                        setPlayersList(message.players);
                        break;
                    case "player_snapshot":
                        setPlayerDetails(message.data);
                        break;
                    case "player_update":
                        setPlayerDetails(message.data);
                        break;
                }
            });

            socket.addEventListener("close", () => {
                setConnected(false);

                if (!shouldReconnect) return;

                const delay = Math.min(
                    1000 * Math.pow(2, reconnectAttempts),
                    30000
                );

                reconnectAttempts++;

                reconnectTimer = setTimeout(connect, delay);
            });
        }

        connect();

        return () => {
            socket?.close();
            socketRef.current = null;
        };

    }, []);

    return {
        playersList: playersList,
        playerDetails: playerDetails,
        connected
    };
}