import Ajax from './ajax.js';
import { isObject, load, save } from './storage.js';

export const PAGE_SIZE = 24;

const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
const CACHE_KEY = 'pokedex-cache';

const ajax = new Ajax({ baseURL: 'https://pokeapi.co/api/v2/', timeout: 8000 });
const cache = load(CACHE_KEY, {}, isObject);

async function cached(path, map) {
    if (cache[path]) {
        return cache[path];
    }

    const data = map(await ajax.get(path));
    cache[path] = data;
    save(CACHE_KEY, cache);
    return data;
}

function spriteUrl(id) {
    return `${SPRITES}/${id}.png`;
}

function toItem(id, name) {
    return { id, name, sprite: spriteUrl(id) };
}

function fromResource(resource) {
    const id = Number(resource.url.split('/').filter(Boolean).pop());
    return toItem(id, resource.name);
}

function toPokemon(data) {
    return {
        id: data.id,
        name: data.name,
        sprite: spriteUrl(data.id),
        image: data.sprites.other?.['official-artwork']?.front_default ?? spriteUrl(data.id),
        types: data.types.map((entry) => entry.type.name),
        stats: data.stats.map((entry) => ({ name: entry.stat.name, value: entry.base_stat })),
        height: data.height / 10,
        weight: data.weight / 10,
    };
}

function toPage(items, page) {
    const start = page * PAGE_SIZE;
    return { count: items.length, items: items.slice(start, start + PAGE_SIZE) };
}

export function getPokemonList(page) {
    const params = new URLSearchParams({ limit: PAGE_SIZE, offset: page * PAGE_SIZE });
    return cached(`pokemon?${params}`, (data) => ({
        count: data.count,
        items: data.results.map(fromResource),
    }));
}

export async function getPokemonByType(type, page) {
    const items = await cached(`type/${encodeURIComponent(type)}`, (data) =>
        data.pokemon.map((entry) => fromResource(entry.pokemon)),
    );
    return toPage(items, page);
}

export async function getPokemon(name) {
    try {
        return await cached(`pokemon/${encodeURIComponent(name)}`, toPokemon);
    } catch (error) {
        if (error.status === 404) {
            return null;
        }
        throw error;
    }
}

export async function searchPokemon(query, type) {
    const pokemon = await getPokemon(query);

    if (!pokemon || (type && !pokemon.types.includes(type))) {
        return { count: 0, items: [] };
    }
    return { count: 1, items: [toItem(pokemon.id, pokemon.name)] };
}

export function getList({ query, type, page }) {
    if (query) {
        return searchPokemon(query, type);
    }
    if (type) {
        return getPokemonByType(type, page);
    }
    return getPokemonList(page);
}

export function getTypes() {
    const params = new URLSearchParams({ limit: 100 });
    return cached(`type?${params}`, (data) => data.results.map((type) => type.name));
}
