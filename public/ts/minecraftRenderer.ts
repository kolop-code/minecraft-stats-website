import JSZip from "jszip";

let zipPromise: Promise<JSZip> | null = null;
let assetsPromise: Promise<any> | null = null;

async function getZip() {
    if (!zipPromise) {
        zipPromise = (async () => {
            const JSZip = (await import("jszip")).default;

            const response = await fetch(
                `${import.meta.env.BASE_URL}imgs/minecraft/minecraft-26.3.zip`
            );

            if (!response.ok)
                throw new Error("Failed to download Minecraft assets");

            return JSZip.loadAsync(await response.arrayBuffer());
        })().catch(error => {
            zipPromise = null;
            throw error;
        });
    }

    return zipPromise;
}

export async function getMinecraftAssets() {
    if (!assetsPromise) {
        assetsPromise = (async () => {
            const { prepareAssets } = await import("block-model-renderer");
            const zip = await getZip();

            const buffer = await zip.generateAsync({
                type: "arraybuffer"
            });

            return prepareAssets([buffer]);
        })().catch(error => {
            assetsPromise = null;
            throw error;
        });
    }

    return assetsPromise;
}

const textureCache = new Map<string, Promise<string>>();

export async function getMinecraftTexture(path: string): Promise<string> {
    if (textureCache.has(path)) {
        return textureCache.get(path)!;
    }

    const promise = (async () => {
        const zip = await getZip();

        const file = zip.file(
            `assets/minecraft/${path}`
        );

        if (!file) {
            throw new Error(`Texture not found: ${path}`);
        }

        const blob = await file.async("blob");

        return URL.createObjectURL(blob);
    })();

    textureCache.set(path, promise);

    try {
        return await promise;
    } catch (error) {
        textureCache.delete(path);
        throw error;
    }
}