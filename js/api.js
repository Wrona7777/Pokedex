import Ajax from './ajax.js';

export const PAGE_SIZE = 24;

const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

const ajax = new Ajax({ baseURL: 'https://pokeapi.co/api/v2/' });

function spriteUrl(id) {
    return `${SPRITES}/${id}.png`;
}

function fromResource(resource) {
    const id = Number(resource.url.split('/').filter(Boolean).pop());
    return { id, name: resource.name, sprite: spriteUrl(id) };
}

export async function getPokemonList(page) {
    const params = new URLSearchParams({ limit: PAGE_SIZE, offset: page * PAGE_SIZE });
    const data = await ajax.get(`pokemon?${params}`);

    return {
        count: data.count,
        items: data.results.map(fromResource),
    };
}
