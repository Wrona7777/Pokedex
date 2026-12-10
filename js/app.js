import { getPokemonList } from './api.js';
import { store } from './store.js';
import { initUI } from './ui.js';

const prevButton = document.querySelector('#prev-page');
const nextButton = document.querySelector('#next-page');

async function loadList() {
    store.startLoading();
    try {
        store.setList(await getPokemonList(store.getState().page));
    } catch (error) {
        console.error(error);
        store.setError();
    }
}

function changePage(step) {
    store.setPage(store.getState().page + step);
    loadList();
}

prevButton.addEventListener('click', () => changePage(-1));
nextButton.addEventListener('click', () => changePage(1));

initUI();
loadList();
