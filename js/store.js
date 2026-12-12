import { load, save } from './storage.js';

export const TEAM_SIZE = 6;

const STORAGE_KEY = 'pokedex-state';

const saved = load(STORAGE_KEY, {});

class Store {
    #state = {
        page: saved.page ?? 0,
        query: saved.query ?? '',
        list: [],
        count: 0,
        status: 'idle',
        detailsStatus: 'closed',
        detailsName: null,
        selected: null,
        draft: saved.draft ?? [],
        teams: saved.teams ?? [],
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

        const { page, query, draft, teams } = this.#state;
        save(STORAGE_KEY, { page, query, draft, teams });

        this.#listeners.forEach((listener) => listener(this.#state));
    }

    setPage(page) {
        this.#setState({ page });
    }

    setQuery(query) {
        this.#setState({ query, page: 0 });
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

    addMember(pokemon) {
        const { draft } = this.#state;

        if (draft.length >= TEAM_SIZE || draft.some((member) => member.id === pokemon.id)) {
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
}

export const store = new Store();
