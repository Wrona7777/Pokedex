import { PAGE_SIZE } from './api.js';
import { store } from './store.js';

const listStatus = document.querySelector('#list-status');
const list = document.querySelector('#pokemon-list');
const pageInfo = document.querySelector('#page-info');
const prevButton = document.querySelector('#prev-page');
const nextButton = document.querySelector('#next-page');

const MESSAGES = {
    loading: 'Ładowanie Pokémonów…',
    error: 'Nie udało się pobrać danych z PokeAPI. Spróbuj ponownie później.',
};

function createTile(pokemon) {
    const item = document.createElement('li');
    item.className = 'tile';

    const image = document.createElement('img');
    image.src = pokemon.sprite;
    image.alt = pokemon.name;
    image.width = 96;
    image.height = 96;

    const number = document.createElement('span');
    number.className = 'tile-number';
    number.textContent = `#${pokemon.id}`;

    const name = document.createElement('span');
    name.className = 'tile-name';
    name.textContent = pokemon.name;

    item.append(image, number, name);
    return item;
}

function render(state) {
    listStatus.textContent = MESSAGES[state.status] ?? '';
    listStatus.dataset.state = state.status;
    list.replaceChildren(...state.list.map(createTile));

    const pages = Math.max(1, Math.ceil(state.count / PAGE_SIZE));
    pageInfo.textContent = `Strona ${state.page + 1} z ${pages}`;
    prevButton.disabled = state.status === 'loading' || state.page === 0;
    nextButton.disabled = state.status === 'loading' || state.page >= pages - 1;
}

export function initUI() {
    store.subscribe(render);
    render(store.getState());
}
