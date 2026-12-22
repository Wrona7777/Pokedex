const STAT_NAMES = {
    hp: 'Życie',
    attack: 'Atak',
    defense: 'Obrona',
    'special-attack': 'Sp. atak',
    'special-defense': 'Sp. obrona',
    speed: 'Szybkość',
};

const template = document.createElement('template');
template.innerHTML = `
    <style>
        :host {
            display: block;
        }

        :host([hidden]) {
            display: none;
        }

        .card {
            display: grid;
            gap: var(--space-s, 0.5rem);
            text-align: center;
            animation: appear 0.4s ease-out;
        }

        .number {
            margin: 0;
            color: var(--color-muted, #5d6474);
            font-weight: 600;
        }

        h2 {
            margin: 0;
            font-size: 1.75rem;
            text-transform: capitalize;
        }

        img {
            display: block;
            width: 100%;
            max-width: 220px;
            height: auto;
            margin: 0 auto;
        }

        .types {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: var(--space-xs, 0.25rem);
            margin: 0;
            padding: 0;
            list-style: none;
        }

        .types li {
            padding: 0.125rem var(--space-m, 1rem);
            border-radius: var(--radius-round, 999px);
            color: var(--color-text, #1e2330);
            background: var(--color-accent, #ffcb05);
            font-size: 0.875rem;
            font-weight: 600;
            text-transform: capitalize;
        }

        .info {
            display: flex;
            justify-content: center;
            gap: var(--space-l, 1.5rem);
            margin: 0;
        }

        dt {
            color: var(--color-muted, #5d6474);
            font-size: 0.875rem;
        }

        dd {
            margin: 0;
            font-weight: 600;
        }

        h3 {
            margin: var(--space-s, 0.5rem) 0 0;
            font-size: 1rem;
            text-align: left;
        }

        .stats {
            display: grid;
            gap: var(--space-xs, 0.25rem);
            margin: 0;
            padding: 0;
            list-style: none;
            text-align: left;
        }

        .stats li {
            display: grid;
            grid-template-columns: 6.5rem 1fr 2.5rem;
            align-items: center;
            gap: var(--space-s, 0.5rem);
            font-size: 0.875rem;
        }

        .bar {
            height: 0.625rem;
            overflow: hidden;
            border-radius: var(--radius-round, 999px);
            background: var(--color-surface-alt, #eceef3);
        }

        .fill {
            display: block;
            width: calc(var(--value) / 255 * 100%);
            height: 100%;
            border-radius: inherit;
            background: var(--color-primary, #d62828);
            animation: grow 0.8s ease-out;
        }

        .value {
            font-weight: 600;
            text-align: right;
        }

        button {
            justify-self: center;
            margin-top: var(--space-s, 0.5rem);
            padding: var(--space-s, 0.5rem) var(--space-l, 1.5rem);
            border: none;
            border-radius: var(--radius-round, 999px);
            color: var(--color-on-primary, #ffffff);
            background: var(--color-primary, #d62828);
            font: inherit;
            font-weight: 600;
            cursor: pointer;
            transition: background-color var(--transition, 0.2s ease);
        }

        button:hover:not(:disabled) {
            background: var(--color-primary-dark, #a81f1f);
        }

        button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        @keyframes appear {
            from {
                opacity: 0;
                transform: scale(0.95);
            }
        }

        @keyframes grow {
            from {
                width: 0;
            }
        }
    </style>
    <article class="card">
        <p class="number"></p>
        <h2 class="name"></h2>
        <img class="image" width="220" height="220" alt="" />
        <ul class="types"></ul>
        <dl class="info">
            <div>
                <dt>Wzrost</dt>
                <dd class="height"></dd>
            </div>
            <div>
                <dt>Waga</dt>
                <dd class="weight"></dd>
            </div>
        </dl>
        <h3>Statystyki</h3>
        <ul class="stats"></ul>
        <button type="button" class="toggle"></button>
    </article>
`;

function createType(type) {
    const item = document.createElement('li');
    item.textContent = type;
    return item;
}

function createStat(stat) {
    const item = document.createElement('li');

    const label = document.createElement('span');
    label.textContent = STAT_NAMES[stat.name] ?? stat.name;

    const bar = document.createElement('span');
    bar.className = 'bar';
    const fill = document.createElement('span');
    fill.className = 'fill';
    fill.style.setProperty('--value', stat.value);
    bar.append(fill);

    const value = document.createElement('span');
    value.className = 'value';
    value.textContent = stat.value;

    item.append(label, bar, value);
    return item;
}

class PokemonCard extends HTMLElement {
    static observedAttributes = ['in-team', 'team-full'];

    #pokemon = null;

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.append(template.content.cloneNode(true));
        this.#find('.toggle').addEventListener('click', () => this.#toggle());
        this.#updateButton();
    }

    get pokemon() {
        return this.#pokemon;
    }

    set pokemon(value) {
        this.#pokemon = value;
        this.#render();
    }

    attributeChangedCallback() {
        this.#updateButton();
    }

    #find(selector) {
        return this.shadowRoot.querySelector(selector);
    }

    #toggle() {
        this.dispatchEvent(
            new CustomEvent('team-toggle', {
                detail: { pokemon: this.#pokemon },
                bubbles: true,
                composed: true,
            }),
        );
    }

    #render() {
        const pokemon = this.#pokemon;
        if (!pokemon) {
            return;
        }

        this.#find('.number').textContent = `#${String(pokemon.id).padStart(3, '0')}`;
        this.#find('.name').textContent = pokemon.name;

        const image = this.#find('.image');
        image.src = pokemon.image;
        image.alt = `Oficjalna grafika: ${pokemon.name}`;

        this.#find('.types').replaceChildren(...pokemon.types.map(createType));
        this.#find('.height').textContent = `${pokemon.height.toLocaleString('pl-PL')} m`;
        this.#find('.weight').textContent = `${pokemon.weight.toLocaleString('pl-PL')} kg`;
        this.#find('.stats').replaceChildren(...pokemon.stats.map(createStat));
    }

    #updateButton() {
        const button = this.#find('.toggle');
        const inTeam = this.hasAttribute('in-team');
        const full = this.hasAttribute('team-full') && !inTeam;

        button.disabled = full;
        if (inTeam) {
            button.textContent = 'Usuń z drużyny';
        } else if (full) {
            button.textContent = 'Drużyna jest pełna';
        } else {
            button.textContent = 'Dodaj do drużyny';
        }
    }
}

customElements.define('pokemon-card', PokemonCard);
