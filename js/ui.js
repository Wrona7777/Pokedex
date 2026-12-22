import { PAGE_SIZE } from './api.js';
import { store, TEAM_SIZE } from './store.js';

const listStatus = document.querySelector('#list-status');
const list = document.querySelector('#pokemon-list');
const pagination = document.querySelector('#pagination');
const pageInfo = document.querySelector('#page-info');
const prevButton = document.querySelector('#prev-page');
const nextButton = document.querySelector('#next-page');
const typeSelect = document.querySelector('#type-filter');
const allTypesOption = typeSelect.querySelector('option');
const dialog = document.querySelector('#details');
const detailsStatus = document.querySelector('#details-status');
const card = document.querySelector('#card');
const draftCount = document.querySelector('#draft-count');
const draftEmpty = document.querySelector('#draft-empty');
const draftList = document.querySelector('#draft-list');
const teamMessage = document.querySelector('#team-message');
const teamsEmpty = document.querySelector('#teams-empty');
const teamList = document.querySelector('#team-list');

const LIST_MESSAGES = {
    loading: 'Ładowanie Pokémonów…',
    error: 'Nie udało się pobrać danych z PokeAPI. Sprawdź połączenie i spróbuj ponownie.',
    empty: 'Brak wyników. Zmień nazwę albo typ.',
};

const DETAILS_MESSAGES = {
    loading: 'Ładowanie szczegółów…',
    error: 'Nie udało się pobrać szczegółów tego Pokémona.',
};

let previous = {};

function changed(state, ...keys) {
    return keys.some((key) => state[key] !== previous[key]);
}

function createImage(src, alt, size) {
    const image = document.createElement('img');
    image.src = src;
    image.alt = alt;
    image.width = size;
    image.height = size;
    image.loading = 'lazy';
    return image;
}

function createTile(pokemon) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.dataset.name = pokemon.name;

    const number = document.createElement('span');
    number.className = 'tile-number';
    number.textContent = `#${String(pokemon.id).padStart(3, '0')}`;

    const name = document.createElement('span');
    name.className = 'tile-name';
    name.textContent = pokemon.name;

    button.append(createImage(pokemon.sprite, pokemon.name, 96), number, name);
    item.append(button);
    return item;
}

function createMember(pokemon, removable) {
    const item = document.createElement('li');
    item.className = 'member';

    const name = document.createElement('span');
    name.textContent = pokemon.name;
    item.append(createImage(pokemon.sprite, pokemon.name, 40), name);

    if (removable) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'remove';
        button.dataset.id = pokemon.id;
        button.textContent = '×';
        button.setAttribute('aria-label', `Usuń ${pokemon.name} ze składu`);
        item.append(button);
    }
    return item;
}

function createTeam(team) {
    const item = document.createElement('li');
    const article = document.createElement('article');
    article.className = 'team';

    const title = document.createElement('h4');
    title.textContent = team.name;

    const description = document.createElement('p');
    description.textContent = team.description || 'Bez opisu.';

    const members = document.createElement('ul');
    members.className = 'member-list';
    members.append(...team.members.map((member) => createMember(member, false)));

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button button-secondary';
    button.dataset.teamId = team.id;
    button.textContent = 'Usuń drużynę';

    article.append(title, description, members, button);
    item.append(article);
    return item;
}

function createOption(type) {
    const option = document.createElement('option');
    option.value = type;
    option.textContent = type;
    return option;
}

function renderList(state) {
    const key = state.status === 'ready' && state.list.length === 0 ? 'empty' : state.status;
    listStatus.textContent = LIST_MESSAGES[key] ?? '';
    listStatus.dataset.state = key;
    list.setAttribute('aria-busy', state.status === 'loading');

    if (changed(state, 'list')) {
        list.replaceChildren(...state.list.map(createTile));
    }
}

function renderPagination(state) {
    const pages = Math.max(1, Math.ceil(state.count / PAGE_SIZE));
    const loading = state.status === 'loading';

    pagination.hidden = state.query !== '';
    pageInfo.textContent = `Strona ${state.page + 1} z ${pages}`;
    prevButton.disabled = loading || state.page === 0;
    nextButton.disabled = loading || state.page >= pages - 1;
}

function renderTypes(state) {
    typeSelect.replaceChildren(allTypesOption, ...state.types.map(createOption));
    typeSelect.value = state.type;
}

function renderDetails(state) {
    if (state.detailsStatus === 'closed') {
        if (dialog.open) {
            dialog.close();
        }
        return;
    }

    detailsStatus.textContent = DETAILS_MESSAGES[state.detailsStatus] ?? '';
    detailsStatus.dataset.state = state.detailsStatus;
    card.hidden = state.detailsStatus !== 'ready';

    if (state.selected && card.pokemon !== state.selected) {
        card.pokemon = state.selected;
    }
    card.toggleAttribute('in-team', state.draft.some((member) => member.id === state.selected?.id));
    card.toggleAttribute('team-full', state.draft.length >= TEAM_SIZE);

    if (!dialog.open) {
        dialog.showModal();
    }
}

function renderDraft(state) {
    draftCount.textContent = state.draft.length;
    draftEmpty.hidden = state.draft.length > 0;
    draftList.replaceChildren(...state.draft.map((member) => createMember(member, true)));
    teamMessage.textContent = state.message;
}

function renderTeams(state) {
    teamsEmpty.hidden = state.teams.length > 0;
    teamList.replaceChildren(...state.teams.map(createTeam));
}

function render(state) {
    if (changed(state, 'list', 'status')) {
        renderList(state);
    }
    if (changed(state, 'page', 'count', 'status', 'query')) {
        renderPagination(state);
    }
    if (changed(state, 'types')) {
        renderTypes(state);
    }
    if (changed(state, 'detailsStatus', 'selected', 'draft')) {
        renderDetails(state);
    }
    if (changed(state, 'draft', 'message')) {
        renderDraft(state);
    }
    if (changed(state, 'teams')) {
        renderTeams(state);
    }
    previous = state;
}

export function initUI() {
    store.subscribe(render);
    render(store.getState());
}
