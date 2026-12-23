import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const localImage = z.string().regex(/^\/images\/[a-z\d_-]+(?:\/[a-z\d_-]+)*\.(?:avif|webp|jpe?g|png)$/);

const excursions = defineCollection({
  loader: glob({ base: './src/content/excursions', pattern: '**/*.md' }),
  schema: z.object({
    slug: z.string().regex(/^[a-z\d]+(?:-[a-z\d]+)*$/),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    seoTitle: z.string().trim().min(1).optional(),
    draft: z.boolean().default(false),
    gallery: z.array(z.object({
      src: localImage,
      alt: z.string().trim().min(1),
      caption: z.string().trim().min(1),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    })).default([]),
  }),
});

export const collections = { excursions };
