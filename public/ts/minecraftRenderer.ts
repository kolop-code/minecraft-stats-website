let assetsPromise: ReturnType<typeof loadAssets> | null = null;

async function loadAssets() {
    // Import only when called in the browser
    const { prepareAssets } = await import("block-model-renderer");

    const response = await fetch(`${import.meta.env.BASE_URL}imgs/minecraft/minecraft-26.3.zip`);

    if (!response.ok) {
        throw new Error("Failed to download Minecraft assets");
    }

    const buffer = await response.arrayBuffer();

    return prepareAssets([buffer]);
}

export function getMinecraftAssets() {
    if (!assetsPromise) {
        assetsPromise = loadAssets().catch(error => {
            assetsPromise = null;
            throw error;
        });
    }

    return assetsPromise;
}