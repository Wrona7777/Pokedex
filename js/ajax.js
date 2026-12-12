export default class Ajax {
    constructor(options = {}) {
        this.baseURL = options.baseURL ?? '';
        this.headers = options.headers ?? {};
    }

    async request(method, url, data, options = {}) {
        const headers = { ...this.headers, ...options.headers };
        const settings = { method, headers };

        if (data !== undefined) {
            headers['Content-Type'] = 'application/json';
            settings.body = JSON.stringify(data);
        }

        const response = await fetch(this.baseURL + url, settings);

        if (!response.ok) {
            const error = new Error(`Błąd HTTP ${response.status}`);
            error.status = response.status;
            throw error;
        }

        return response.status === 204 ? null : response.json();
    }

    async get(url, options) {
        return this.request('GET', url, undefined, options);
    }

    async post(url, data, options) {
        return this.request('POST', url, data, options);
    }

    async put(url, data, options) {
        return this.request('PUT', url, data, options);
    }

    async delete(url, options) {
        return this.request('DELETE', url, undefined, options);
    }
}
