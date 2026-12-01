import {StrictMode, useEffect, useState} from "react";

function PlayerViewer() {

    const [data, setData] = useState(null);

    useEffect(() => {
            async function fetchData() {
                const response = await fetch("http://localhost:8080/api/player-inventories");

                const result = await response.json();
                setData(result);
            }

            fetchData();
        }, []);

        return (
            <StrictMode>
                <div className="player-viewer">
                    <h1 className="player-viewer__title">Players</h1>
                    <ul className="player-viewer__list">
                        {
                            
                        }
                    </ul>
                </div>
            </StrictMode>
        );
    }

    export default PlayerViewer;