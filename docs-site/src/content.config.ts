import { defineCollection, z } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        badge: z
          .union([
            z.string(),
            z.object({
              text: z.string(),
              variant: z
                .enum(["note", "danger", "success", "caution", "tip", "default"])
                .default("default"),
              class: z.string().optional(),
            }),
          ])
          .optional(),
      }),
    }),
  }),
};
