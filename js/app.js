import './components/pokemon-card.js';
import { getList, getPokemon } from './api.js';
import { store } from './store.js';
import { initUI } from './ui.js';

const searchForm = document.querySelector('#search-form');
const list = document.querySelector('#pokemon-list');
const prevButton = document.querySelector('#prev-page');
const nextButton = document.querySelector('#next-page');
const dialog = document.querySelector('#details');
const addButton = document.querySelector('#add-member');
const teamForm = document.querySelector('#team-form');
const draftList = document.querySelector('#draft-list');

async function loadList() {
    store.startLoading();
    try {
        store.setList(await getList(store.getState()));
    } catch (error) {
        console.error(error);
        store.setError();
    }
}

async function showDetails(name) {
    store.openDetails(name);
    try {
        const pokemon = await getPokemon(name);
        if (pokemon) {
            store.setDetails(pokemon);
        } else {
            store.setDetailsError(name);
        }
    } catch (error) {
        console.error(error);
        store.setDetailsError(name);
    }
}

function changePage(step) {
    store.setPage(store.getState().page + step);
    loadList();
}

searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = new FormData(searchForm).get('query').trim().toLowerCase();
    store.setQuery(query);
    loadList();
});

searchForm.addEventListener('reset', () => {
    store.setQuery('');
    loadList();
});

prevButton.addEventListener('click', () => changePage(-1));
nextButton.addEventListener('click', () => changePage(1));

list.addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (tile) {
        showDetails(tile.dataset.name);
    }
});

dialog.addEventListener('close', () => store.closeDetails());

addButton.addEventListener('click', () => store.addMember(store.getState().selected));

draftList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-id]');
    if (button) {
        store.removeMember(Number(button.dataset.id));
    }
});

teamForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(teamForm);
    const saved = store.addTeam({
        name: data.get('name').trim(),
        description: data.get('description').trim(),
    });
    if (saved) {
        teamForm.reset();
    }
});

searchForm.elements.query.value = store.getState().query;
initUI();
loadList();
