import state from './state.js';
import { saveState } from './storage.js';

let speciesData = [];

function limparBonusEspecie() {

    for (const key in state.character.attributes) {

        state.character.attributes[key].species = 0;

    }

}

function aplicarBonusEspecie(species) {

    limparBonusEspecie();

    if (!species.bonus) return;

    for (const key in species.bonus) {

        state.character.attributes[key].species =
            species.bonus[key];

    }

}

export async function initSpecies() {

    const response = await fetch('./data/species.json');

    speciesData = await response.json();

    const select = document.getElementById('speciesSelect');

    speciesData.forEach(species => {

        const option = document.createElement('option');

        option.value = species.id;

        option.textContent = species.nome;

        select.appendChild(option);

    });

    if (state.character.species) {

        select.value = state.character.species;

        showSpecies(state.character.species);

    }

    select.addEventListener('change', () => {

        state.character.species = select.value;

        const species = speciesData.find(s => s.id === select.value);

        if (species) {

            aplicarBonusEspecie(species);

        }

        saveState();

        showSpecies(select.value);

        // Atualiza os atributos se a página estiver aberta
        import('./pointbuy.js').then(module => module.initPointBuy());

    });

}

function showSpecies(id) {

    const info = document.getElementById('speciesInfo');

    const species = speciesData.find(s => s.id === id);

    if (!species) {

        info.innerHTML = '<p>Selecione uma espécie para ver os detalhes.</p>';

        return;

    }

    info.innerHTML = `

        <h3>${species.nome}</h3>

        <p><strong>Descrição:</strong> ${species.descricao}</p>

        <p><strong>Tamanho:</strong> ${species.tamanho}</p>

        <p><strong>Deslocamento:</strong> ${species.deslocamento}</p>

        <p><strong>Visão no Escuro:</strong> ${species.visaoEscuro ? 'Sim' : 'Não'}</p>

        <h4>Traços</h4>

        <ul>
            ${species.tracos.map(t => `<li>${t}</li>`).join('')}
        </ul>

    `;

}