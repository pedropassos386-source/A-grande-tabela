import state from './state.js';

import { saveState } from './storage.js';


export function initHome(){

    console.log('Home iniciada');

    const nameInput =
        document.getElementById('characterName');

    const levelInput =
        document.getElementById('characterLevel');

    if(!nameInput || !levelInput){

        console.error('Campos da Home não encontrados');

        return;

    }

    nameInput.addEventListener('input',()=>{

        state.character.name =
            nameInput.value;

        saveState();

    });

    levelInput.addEventListener('input',()=>{

        state.character.level =
            parseInt(levelInput.value) || 1;

        saveState();

    });

}