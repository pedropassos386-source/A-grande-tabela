import state from '../state.js';

const KEY = 'character-forge-save';

export function saveState(){

    localStorage.setItem(KEY, JSON.stringify(state));

}

export function loadState(){

    const data = localStorage.getItem(KEY);

    if(!data) return;

    const saved = JSON.parse(data);

    const attrs = saved.character?.attributes;

    if(attrs){

        for(const key in state.character.attributes){

            const value = attrs[key];

            if(typeof value === 'number'){

                // converte formato antigo
                state.character.attributes[key].base = value;
                state.character.attributes[key].species = 0;

            }else if(value){

                state.character.attributes[key].base =
                    value.base ?? 8;

                state.character.attributes[key].species =
                    value.species ?? 0;
            }
        }
    }

    state.character.species =
        saved.character?.species ?? null;
}