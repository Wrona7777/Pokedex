export function isObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function load(key, fallback, isValid = () => true) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data !== null && isValid(data) ? data : fallback;
    } catch {
        return fallback;
    }
}

// zapisywanie do localstorage
export function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.warn('Nie udało się zapisać danych w localStorage', error);
    }
}
