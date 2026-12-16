import JSZip from "jszip";

const MANIFEST_URL =
    "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";

interface VersionManifest {
    latest: {
        release: string;
        snapshot: string;
    };
    versions: {
        id: string;
        type: string;
        url: string;
    }[];
}

interface VersionInfo {
    id: string;
    downloads: {
        client: {
            url: string;
            sha1: string;
        };
    };
}

let manifestPromise: Promise<VersionManifest> | null = null;

const versionInfoPromises = new Map<string, Promise<VersionInfo>>();
const zipPromises = new Map<string, Promise<JSZip>>();
const assetsPromises = new Map<string, Promise<any>>();

let serverVersion: string | null = null;

export function setMinecraftServerVersion(version: string) {
    if (serverVersion === version) return;

    serverVersion = version;
}

function getMinecraftServerVersion(): string {
    if (!serverVersion) {
        throw new Error("Minecraft server version is not available yet");
    }

    return serverVersion;
}

async function getManifest(): Promise<VersionManifest> {
    if (!manifestPromise) {
        manifestPromise = fetch(MANIFEST_URL)
            .then(async response => {
                if (!response.ok) {
                    throw new Error("Failed to fetch Minecraft version manifest");
                }

                return response.json();
            })
            .catch(error => {
                manifestPromise = null;
                throw error;
            });
    }

    return manifestPromise;
}

async function getVersionInfo(): Promise<VersionInfo> {
    const version = getMinecraftServerVersion();
    if (!versionInfoPromises.has(version)) {
        const promise = (async () => {
            const manifest = await getManifest();

            const entry = manifest.versions.find(v => v.id === version);

            if (!entry) {
                throw new Error(`Minecraft version not found: ${version}`);
            }

            const response = await fetch(entry.url);

            if (!response.ok) {
                throw new Error(`Failed to fetch metadata for ${version}`);
            }

            return await response.json() as VersionInfo;
        })().catch(error => {
            versionInfoPromises.delete(version);
            throw error;
        });

        versionInfoPromises.set(version, promise);
    }

    return versionInfoPromises.get(version)!;
}

async function getZip(): Promise<JSZip> {
    const version = getMinecraftServerVersion();
    if (!zipPromises.has(version)) {
        const promise = (async () => {
            const versionInfo = await getVersionInfo();

            const response = await fetch(versionInfo.downloads.client.url);

            if (!response.ok) {
                throw new Error(`Failed to download Minecraft ${version}`);
            }

            const buffer = await response.arrayBuffer();

            return await JSZip.loadAsync(buffer);
        })().catch(error => {
            zipPromises.delete(version);
            throw error;
        });

        zipPromises.set(version, promise);
    }

    return zipPromises.get(version)!;
}

export async function getMinecraftAssets() {
    const version = getMinecraftServerVersion();
    if (!assetsPromises.has(version)) {
        const promise = (async () => {
            const { prepareAssets } = await import("block-model-renderer");

            const zip = await getZip();

            const buffer = await zip.generateAsync({
                type: "arraybuffer"
            });

            return prepareAssets([buffer]);
        })().catch(error => {
            assetsPromises.delete(version);
            throw error;
        });

        assetsPromises.set(version, promise);
    }

    return assetsPromises.get(version)!;
}

const textureCache = new Map<string, Promise<string>>();

export async function getMinecraftTexture(
    path: string
): Promise<string> {
    const version = getMinecraftServerVersion();
    const cacheKey = `${version}:${path}`;

    if (textureCache.has(cacheKey)) {
        return textureCache.get(cacheKey)!;
    }

    const promise = (async () => {
        const zip = await getZip();

        const file = zip.file(`assets/minecraft/${path}`);

        if (!file) {
            throw new Error(`Texture not found in Minecraft ${version}: ${path}`);
        }

        const blob = await file.async("blob");

        return URL.createObjectURL(blob);
    })();

    textureCache.set(cacheKey, promise);

    try {
        return await promise;
    } catch (error) {
        textureCache.delete(cacheKey);
        throw error;
    }
}
