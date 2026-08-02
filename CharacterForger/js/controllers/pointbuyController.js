import state from "../state.js";
import { saveState } from '../services/storage.js';
import { rolarTeste } from '../services/diceService.js';
import { calcularModificador } from '../utils/modifier.js';

function spentPoints() {

    let total = 0;

    Object.values(state.character.attributes).forEach(attr => {
        total += state.costs[attr.base];
    });

    return total;
}

function obterValoresDoAtributo(atributo) {
    const valor = state.character.attributes[atributo];
    const base = Number(valor.base ?? 8);
    const species = Number(valor.species ?? 0);
    const total = base + species;

    return {
        base,
        species,
        total,
        modificador: calcularModificador(total)
    };
}

function updateScreen() {

    const attrs = state.character.attributes;

    for (const key in attrs) {

        const { base, species, total, modificador } =
            obterValoresDoAtributo(key);

        // garante números válidos
        document.getElementById(key).textContent = total;

        const card = document.getElementById(key).closest('.attribute-card');

        card.classList.remove('low', 'mid', 'high', 'max');

        if (base <= 8) {
            card.classList.add('low');
        } else if (base <= 11) {
            card.classList.add('mid');
        } else if (base <= 14) {
            card.classList.add('high');
        } else {
            card.classList.add('max');
        }

        document.getElementById(key + 'Cost').textContent =
            state.costs[base];

        const mod = modificador;

        const modElement = document.getElementById(key + 'Mod');

        modElement.textContent =
            mod >= 0 ? '+' + mod : mod;

        const speciesElement = document.getElementById(key + 'Species');

        if (species > 0) {
            speciesElement.textContent = `+${species} de espécie`;
        } else {
            speciesElement.textContent = '';
        }

        if (mod < 0) {
            modElement.style.color = '#ff5a5a';
        } else if (mod > 0) {
            modElement.style.color = '#3fd27f';
        } else {
            modElement.style.color = '#ffffff';
        }

        const plus = document.querySelector(
            `.plus[data-attr="${key}"]`
        );

        const minus = document.querySelector(
            `.minus[data-attr="${key}"]`
        );

        plus.disabled = base >= 15;
        minus.disabled = base <= 8;
    }

    const spent = spentPoints();

    state.spent = spent;

    document.getElementById('spent').textContent = spent;

    document.getElementById('remaining').textContent =
        state.points - spent;

    const percent = (spent / state.points) * 100;

    document.getElementById('progressBar').style.width =
        percent + '%';
}

function increase(attr){


    const value = state.character.attributes[attr].base;


    if(value >= 15) return;

    const currentSpent = spentPoints();

    const newSpent =
        currentSpent
        - state.costs[value]
        + state.costs[value + 1];


    if(newSpent > state.points) return;

    state.character.attributes[attr].base =
        value + 1;


    updateScreen();
    saveState();

}

function decrease(attr){


    const value = state.character.attributes[attr].base;

    if(value <= 8) return;

    state.character.attributes[attr].base =
        value - 1;

    updateScreen();
    saveState();

}



function resetAttributes() {

    for (const key in state.character.attributes) {

        state.character.attributes[key].base = 8;

    }

    updateScreen();
    saveState();

}

function applyStandardArray() {

    const values = [15, 14, 13, 12, 10, 8];
    const keys = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

    keys.forEach((key, index) => {
        state.character.attributes[key].base = values[index];
    });

    updateScreen();
    saveState();
}

function rollStat() {

    const rolls = [];

    for (let i = 0; i < 4; i++) {

        rolls.push(Math.floor(Math.random() * 6) + 1);

    }

    rolls.sort((a, b) => a - b);

    // descarta o menor
    rolls.shift();

    return rolls.reduce((a, b) => a + b, 0);

}

function rollAllStats() {

    const results = [];

    for (let i = 0; i < 6; i++) {

        results.push(rollStat());

    }

    // ordena do maior para o menor
    results.sort((a, b) => b - a);

    const keys = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

    keys.forEach((key, index) => {
        state.character.attributes[key].base = results[index];
    });

    updateScreen();
    saveState();

    showRollResults(results);

}

function showRollResults(results) {

    const container = document.getElementById('rollResults');

    container.innerHTML = results
        .map(value => `<div class="roll-value">${value}</div>`)
        .join('');

}

function rolarTesteDeAtributo(button) {
    const atributo = button?.dataset.attribute;

    if (!atributo || !state.character.attributes[atributo]) {
        console.error('Atributo inválido para rolagem:', atributo);
        return;
    }

    const card = button.closest('.attribute-card');

    if (!card) {
        console.error('Card de atributo não encontrado para rolagem:', atributo);
        return;
    }

    const areaResultado = card.querySelector(
        `[data-attribute-roll-result="${atributo}"]`
    );

    if (!areaResultado) {
        console.error('Área de resultado não encontrada para rolagem:', atributo);
        return;
    }

    const { modificador } = obterValoresDoAtributo(atributo);
    const resultado = rolarTeste(modificador);

    areaResultado.className = 'attribute-roll-result';

    if (resultado.critico) {
        areaResultado.classList.add('natural-20');
    }

    if (resultado.falhaCritica) {
        areaResultado.classList.add('natural-1');
    }

    areaResultado.innerHTML = `
        <strong class="attribute-roll-total">Resultado: ${resultado.total}</strong>
        <span class="attribute-roll-details">1d20: ${resultado.dado} ${formatarOperacaoDoModificador(resultado.modificador)}</span>
        ${resultado.critico
            ? '<span class="attribute-roll-natural">20 natural</span>'
            : (resultado.falhaCritica
                ? '<span class="attribute-roll-natural">1 natural</span>'
                : '')}
    `;

    return resultado;
}

function formatarOperacaoDoModificador(modificador) {
    return modificador >= 0
        ? `+ ${modificador}`
        : `- ${Math.abs(modificador)}`;
}

export function initPointBuy(){

    const attributeGrid = document.querySelector('.attribute-grid');

    if (!attributeGrid) {
        console.error('Grid de atributos não encontrado.');
        return;
    }


    // Botões +
    document.querySelectorAll('.plus').forEach(button=>{

        button.addEventListener('click',()=>{

            const attr = button.dataset.attr;

            increase(attr);

        });

    });

    // Botões -
    document.querySelectorAll('.minus').forEach(button=>{

        button.addEventListener('click',()=>{

            const attr = button.dataset.attr;

            decrease(attr);

        });

    });

    attributeGrid.onclick = event => {
        const button = event.target.closest('.attribute-roll-button');

        if (!button) {
            return;
        }

        rolarTesteDeAtributo(button);
    };

    // Resetar
    const resetBtn = document.getElementById('resetAttributes');

    if(resetBtn){

        resetBtn.addEventListener('click', resetAttributes);

    }

    // Standard Array
    const standardBtn = document.getElementById('standardArray');

    if(standardBtn){

        standardBtn.addEventListener('click', applyStandardArray);

    }

    // Rolar Dados
    const rollBtn = document.getElementById('rollStats');

    if(rollBtn){

        rollBtn.addEventListener('click', rollAllStats);

    }

    updateScreen();

}
