import state from "../state.js";
import { saveState } from '../services/storage.js';


function modifier(value) {
    return Math.floor((value - 10) / 2);
}

function spentPoints() {

    let total = 0;

    Object.values(state.character.attributes).forEach(attr => {
        total += state.costs[attr.base];
    });

    return total;
}

function updateScreen() {

    const attrs = state.character.attributes;

    for (const key in attrs) {

        const attr = attrs[key];

        // garante números válidos
        const base = Number(attr.base || 8);
        const species = Number(attr.species || 0);

        const totalValue = base + species;

        document.getElementById(key).textContent = totalValue;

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

        const mod = modifier(totalValue);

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

export function initPointBuy(){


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