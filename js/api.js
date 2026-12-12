import Ajax from './ajax.js';
import { load, save } from './storage.js';

export const PAGE_SIZE = 24;

const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
const CACHE_KEY = 'pokedex-cache';

const ajax = new Ajax({ baseURL: 'https://pokeapi.co/api/v2/' });
const cache = load(CACHE_KEY, {});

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

export function getPokemonList(page) {
    const params = new URLSearchParams({ limit: PAGE_SIZE, offset: page * PAGE_SIZE });
    return cached(`pokemon?${params}`, (data) => ({
        count: data.count,
        items: data.results.map(fromResource),
    }));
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

export async function searchPokemon(query) {
    const pokemon = await getPokemon(query);

    if (!pokemon) {
        return { count: 0, items: [] };
    }
    return { count: 1, items: [toItem(pokemon.id, pokemon.name)] };
}

export function getList({ query, page }) {
    if (query) {
        return searchPokemon(query);
    }
    return getPokemonList(page);
}
