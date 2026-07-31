import state from './state.js';
import { saveState } from './storage.js';

let classesData = [];

export async function initClasses(){

    const response = await fetch('./data/classes.json');

    classesData = await response.json();

    const select = document.getElementById('classSelect');

    classesData.forEach(classe=>{

        const option = document.createElement('option');

        option.value = classe.id;

        option.textContent = classe.nome;

        select.appendChild(option);

    });

    if(state.character.class){

        select.value = state.character.class;

        showClass(state.character.class);

    }

    select.addEventListener('change',()=>{

        state.character.class = select.value;

        saveState();

        showClass(select.value);

    });

}

function showClass(id){

    const info = document.getElementById('classInfo');

    const classe = classesData.find(c=>c.id===id);

    if(!classe){

        info.innerHTML = '<p>Selecione uma classe para ver os detalhes.</p>';

        return;

    }

    const con = state.character.attributes.con.base +
                state.character.attributes.con.species;

    const modCon = Math.floor((con - 10) / 2);

    const vidaInicial = classe.dadoVida + modCon;

    info.innerHTML = `

        <h3>${classe.nome}</h3>

        <p><strong>Descrição:</strong> ${classe.descricao}</p>

        <p><strong>Dado de Vida:</strong> d${classe.dadoVida}</p>

        <p><strong>Vida Inicial:</strong> ${vidaInicial}</p>

        <h4>Proficiências</h4>

        <ul>
            ${classe.profiencias.map(p=>`<li>${p}</li>`).join('')}
        </ul>

        <h4>Perícias Disponíveis</h4>

        <ul>
            ${classe.pericias.map(p=>`<li>${p}</li>`).join('')}
        </ul>

    `;

}