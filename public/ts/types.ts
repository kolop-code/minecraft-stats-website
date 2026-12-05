import {z} from "astro/zod";


export const PlayerInventoriesScheme = z.object({
    inventories: z.array(
        z.object({
            uuid: z.string(),
            ip_address: z.string(),
            display_name: z.string(),
            is_online: z.boolean(),
            health: z.number(),
            hunger: z.number(),
            play_time: z.number(),
            exp: z.object({
                exp: z.number(),
                level: z.number()
            }),
            location: z.object({
                x: z.number(),
                y: z.number(),
                z: z.number(),
                world: z.string()
            }),
            inventory: z.array(
                z.object({
                    item_name: z.string(),
                    position: z.number(),
                    quantity: z.number(),
                    enchantments: z.array(
                        z.object({
                            enchant: z.string(),
                            level: z.number()
                        }).optional()
                    )
                })
            ),
            potion_effects: z.array(
                z.object({
                    type: z.string(),
                    amplifier: z.number(),
                    duration: z.number()
                })
            ),
            skin_data: z.object({
                skin: z.string(),
                cape: z.string(),
                model: z.string()
            })
        })
    )
})

export type PlayerInventories = z.infer<typeof PlayerInventoriesScheme>;