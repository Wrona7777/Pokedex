class Store {
    #state = {
        page: 0,
        list: [],
        count: 0,
        status: 'idle',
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
        this.#listeners.forEach((listener) => listener(this.#state));
    }

    setPage(page) {
        this.#setState({ page });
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
}

export const store = new Store();
