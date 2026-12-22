import './components/pokemon-card.js';
import { getList, getPokemon, getTypes } from './api.js';
import { store } from './store.js';
import { initUI } from './ui.js';

const searchForm = document.querySelector('#search-form');
const typeSelect = document.querySelector('#type-filter');
const list = document.querySelector('#pokemon-list');
const prevButton = document.querySelector('#prev-page');
const nextButton = document.querySelector('#next-page');
const dialog = document.querySelector('#details');
const card = document.querySelector('#card');
const teamForm = document.querySelector('#team-form');
const draftList = document.querySelector('#draft-list');
const teamList = document.querySelector('#team-list');

async function loadList() {
    store.startLoading();
    try {
        store.setList(await getList(store.getState()));
    } catch (error) {
        console.error(error);
        store.setError();
    }
}

async function loadTypes() {
    try {
        store.setTypes(await getTypes());
    } catch (error) {
        console.error(error);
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
    const data = new FormData(searchForm);
    store.setFilters({
        query: data.get('query').trim().toLowerCase(),
        type: data.get('type') ?? '',
    });
    loadList();
});

searchForm.addEventListener('reset', () => {
    store.setFilters({ query: '', type: '' });
    loadList();
});

typeSelect.addEventListener('change', () => searchForm.requestSubmit());

prevButton.addEventListener('click', () => changePage(-1));
nextButton.addEventListener('click', () => changePage(1));

list.addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (tile) {
        showDetails(tile.dataset.name);
    }
});

dialog.addEventListener('close', () => store.closeDetails());

card.addEventListener('team-toggle', (event) => store.toggleMember(event.detail.pokemon));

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

teamList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-team-id]');
    if (button) {
        store.removeTeam(Number(button.dataset.teamId));
    }
});

searchForm.elements.query.value = store.getState().query;
initUI();
loadTypes();
loadList();
