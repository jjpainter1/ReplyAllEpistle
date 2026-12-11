import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().min(1),
    date: z.coerce.date(),
    scripture: z.string().min(1),
    bsb: z
      .string()
      .regex(
        /^https:\/\/biblehub\.com\/bsb\/[a-z0-9-]+\/\d+\.htm$/i,
        'Use a Bible Hub BSB chapter link, such as https://biblehub.com/bsb/genesis/6.htm',
      ),
    summary: z.string().min(1),
    tags: z.array(z.string().min(1)).default([]),
  }),
});

export const collections = { posts };
