import state from '../state.js';
import { carregarDados } from '../services/dataService.js';
import { calcularVidaMaxima } from '../services/characterStatsService.js';


export async function initSummary(){
    const [speciesData, classesData] = await Promise.all([
        carregarDados('../data/species.json'),
        carregarDados('../data/classes.json')
    ]);
    const species = speciesData.find(
        s => s.id === state.character.species
    );

    const classe = classesData.find(
        c => c.id === state.character.class
    );

    document.getElementById('sumName').textContent =
        state.character.name || 'Sem nome';

    document.getElementById('sumLevel').textContent =
        state.character.level;

    document.getElementById('sumSpecies').textContent =
        species ? species.nome : '-';

    document.getElementById('sumClass').textContent =
        classe ? classe.nome : '-';

    document.getElementById('sumSpeed').textContent =
        species ? species.deslocamento : '-';

    document.getElementById('sumDarkvision').textContent =
        species
            ? (species.visaoEscuro ? 'Sim' : 'Não')
            : '-';

    // Vida máxima
    if(classe){

        const con =
            state.character.attributes.con.base +
            state.character.attributes.con.species;

        document.getElementById('sumHp').textContent =
            calcularVidaMaxima(
                classe,
                state.character.level,
                con,
                state.character.combat.hpLevels
            );

    }

    updateAttr('str', 'sumStr');
    updateAttr('dex', 'sumDex');
    updateAttr('con', 'sumCon');
    updateAttr('int', 'sumInt');
    updateAttr('wis', 'sumWis');
    updateAttr('cha', 'sumCha');

}


function updateAttr(key, id){

    const attr = state.character.attributes[key];

    const total =
        attr.base + attr.species;

    const mod =
        Math.floor((total - 10) / 2);

    document.getElementById(id).textContent =
        `${total} (${mod >= 0 ? '+' : ''}${mod})`;

}
