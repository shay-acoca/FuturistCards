import data from '../../../backend/data/showcase.json';
import { normalizeCard } from './card';

// Bundled copy of the gallery, used while the API wakes up or if it is unreachable.
export const SHOWCASE = data.cards.map((card) => ({ ...normalizeCard(card), slug: card.slug, isShowcase: true, views: null }));
export const findShowcase = (slug) => SHOWCASE.find((card) => card.slug === slug);
export const showcaseBySlug = (slug) => findShowcase(slug) || SHOWCASE[0];

// Content of a new card in the studio, so the preview never starts empty.
export const STARTER = normalizeCard(data.demoStarter);
