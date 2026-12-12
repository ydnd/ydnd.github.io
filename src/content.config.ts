import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    originalHeading: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    competitionResult: z.string().optional(),
    categories: z.string(),
    tags: z.array(z.string()).nullable().optional(),
    description: z.string(),
    legacyPath: z.string()
  })
});
export const collections = { posts };
