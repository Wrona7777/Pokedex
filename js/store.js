import { isObject, load, save } from './storage.js';

export const TEAM_SIZE = 6;

const STORAGE_KEY = 'pokedex-state';

function isPokemon(value) {
    return (
        isObject(value) &&
        Number.isInteger(value.id) &&
        typeof value.name === 'string' &&
        typeof value.sprite === 'string'
    );
}

function isTeam(value) {
    return (
        isObject(value) &&
        Number.isInteger(value.id) &&
        typeof value.name === 'string' &&
        typeof value.description === 'string' &&
        Array.isArray(value.members) &&
        value.members.every(isPokemon)
    );
}

function readSaved() {
    const saved = load(STORAGE_KEY, {}, isObject);

    return {
        page: Number.isInteger(saved.page) && saved.page >= 0 ? saved.page : 0,
        query: typeof saved.query === 'string' ? saved.query : '',
        type: typeof saved.type === 'string' ? saved.type : '',
        draft: Array.isArray(saved.draft) ? saved.draft.filter(isPokemon).slice(0, TEAM_SIZE) : [],
        teams: Array.isArray(saved.teams) ? saved.teams.filter(isTeam) : [],
    };
}

class Store {
    #state = {
        ...readSaved(),
        list: [],
        count: 0,
        status: 'idle',
        types: [],
        detailsStatus: 'closed',
        detailsName: null,
        selected: null,
        message: '',
    };

    #listeners = new Set();

    getState() {
        return this.#state;
    }

    subscribe(listener) {
        this.#listeners.add(listener);
        return () => this.#listeners.delete(listener);
    }

    #setState(changes) {
        this.#state = { ...this.#state, ...changes };

        const { page, query, type, draft, teams } = this.#state;
        save(STORAGE_KEY, { page, query, type, draft, teams });

        this.#listeners.forEach((listener) => listener(this.#state));
    }

    setPage(page) {
        this.#setState({ page });
    }

    setFilters({ query, type }) {
        this.#setState({ query, type, page: 0 });
    }

    startLoading() {
        this.#setState({ status: 'loading' });
    }

    setList({ items, count }) {
        this.#setState({ status: 'ready', list: items, count });
    }

    setError() {
        this.#setState({ status: 'error', list: [] });
    }

    setTypes(types) {
        this.#setState({ types });
    }

    openDetails(name) {
        this.#setState({ detailsStatus: 'loading', detailsName: name, selected: null });
    }

    setDetails(pokemon) {
        if (pokemon.name !== this.#state.detailsName) {
            return;
        }
        this.#setState({ detailsStatus: 'ready', selected: pokemon });
    }

    setDetailsError(name) {
        if (name !== this.#state.detailsName) {
            return;
        }
        this.#setState({ detailsStatus: 'error' });
    }

    closeDetails() {
        if (this.#state.detailsStatus === 'closed') {
            return;
        }
        this.#setState({ detailsStatus: 'closed', detailsName: null, selected: null });
    }

    toggleMember(pokemon) {
        const { draft } = this.#state;

        if (draft.some((member) => member.id === pokemon.id)) {
            this.removeMember(pokemon.id);
            return;
        }
        if (draft.length >= TEAM_SIZE) {
            return;
        }

        const member = { id: pokemon.id, name: pokemon.name, sprite: pokemon.sprite };
        this.#setState({ draft: [...draft, member], message: '' });
    }

    removeMember(id) {
        this.#setState({
            draft: this.#state.draft.filter((member) => member.id !== id),
            message: '',
        });
    }

    addTeam({ name, description }) {
        const { draft, teams } = this.#state;

        if (draft.length === 0) {
            this.#setState({ message: 'Dodaj do drużyny co najmniej jednego Pokémona.' });
            return false;
        }

        const team = { id: Date.now(), name, description, members: draft };
        this.#setState({ teams: [...teams, team], draft: [], message: '' });
        return true;
    }

    removeTeam(id) {
        this.#setState({ teams: this.#state.teams.filter((team) => team.id !== id) });
    }
}

export const store = new Store();
