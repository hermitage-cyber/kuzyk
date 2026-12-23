import { getCollection } from 'astro:content';

export async function publishedExcursions() {
  return (await getCollection('excursions', ({ data }) => !data.draft))
    .sort((a, b) => a.data.title.localeCompare(b.data.title, 'ru'));
}

export function excursionPath(slug: string) {
  return `/excursions/${slug}/`;
}
