import {z} from "astro/zod";


const PlayerInventoriesScheme = z.object({
    inventories: z.array(
        z.object({
            uuid: z.string(),
            player_name: z.string()
        })
    )
})

export type PlayerInventories = z.infer<typeof PlayerInventoriesScheme>;