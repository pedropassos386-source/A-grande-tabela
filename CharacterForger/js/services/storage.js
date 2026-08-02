import state, { criarEstadoInicial } from '../state.js';
import { reconstruirPericias } from './skillsService.js';
import {
    garantirEstruturasDeBeneficios,
    reconstruirArmas,
    reconstruirArmaduras,
    reconstruirFerramentas,
    reconstruirIdiomas
} from './proficienciesService.js';
import { normalizarCarteira } from './currencyService.js';
import { normalizarEstruturaDeTalentos } from './featsService.js';

const KEY = 'character-forge-save';

function garantirEstruturaProficiencias(character){

    if(!character.proficiencies ||
        typeof character.proficiencies !== 'object'){

        character.proficiencies = {};
    }

    const proficiencies = character.proficiencies;

    for(const key of ['skills', 'tools', 'weapons', 'armors']){

        if(!Array.isArray(proficiencies[key])){

            proficiencies[key] = [];
        }
    }

    if(!proficiencies.sources ||
        typeof proficiencies.sources !== 'object'){

        proficiencies.sources = {};
    }

    for(const source of ['background', 'class']){

        if(!proficiencies.sources[source] ||
            typeof proficiencies.sources[source] !== 'object'){

            proficiencies.sources[source] = {};
        }

        for(const key of ['skills', 'tools', 'weapons', 'armors']){

            if(!Array.isArray(proficiencies.sources[source][key])){

                proficiencies.sources[source][key] = [];
            }
        }
    }

    return proficiencies;
}

function garantirEstruturaCombate(
    character,
    vidaAtualLegada,
    possuiCombateSalvo
){

    if(!character.combat || typeof character.combat !== 'object'){

        character.combat = {};
    }

    if(character.combat.currentHp === undefined ||
        (!possuiCombateSalvo &&
            character.combat.currentHp === null &&
            vidaAtualLegada !== undefined)){

        character.combat.currentHp = vidaAtualLegada ?? null;
    }

    if(character.combat.temporaryHp === undefined){

        character.combat.temporaryHp = 0;
    }

    if(!character.combat.hpLevels ||
        typeof character.combat.hpLevels !== 'object' ||
        Array.isArray(character.combat.hpLevels)){

        character.combat.hpLevels = {};
    }

    for(const escolha of Object.values(character.combat.hpLevels)){
        if(escolha && typeof escolha === 'object' &&
            escolha.confirmado === undefined &&
            ['rolagem', 'media'].includes(escolha.metodo)){

            escolha.confirmado = true;
        }
    }

    return character.combat;
}

function criarInventoryPadrao(){
    return {
        items: [],
        properties: [],
        currency: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 }
    };
}

function gerarInstanceId(){
    return globalThis.crypto?.randomUUID?.() ??
        `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function garantirEstruturaInventario(character, moedasLegadas){
    const inventarioLegado = Array.isArray(character.inventory)
        ? character.inventory
        : null;

    if(!character.inventory || typeof character.inventory !== 'object' ||
        Array.isArray(character.inventory)){
        character.inventory = criarInventoryPadrao();
    }

    const inventory = character.inventory;
    inventory.items = Array.isArray(inventory.items)
        ? inventory.items
        : (inventarioLegado || []);
    const moedasDoInventario = inventarioLegado
        ? moedasLegadas
        : inventory.currency;

    inventory.currency = moedasDoInventario && typeof moedasDoInventario === 'object'
        ? moedasDoInventario
        : (moedasLegadas || {});

    inventory.currency = normalizarCarteira(inventory.currency);

    inventory.items = inventory.items
        .filter(item => item && typeof item === 'object' && item.itemId)
        .map(item => ({
            ...item,
            instanceId: item.instanceId || gerarInstanceId(),
            quantity: Math.max(1, Number.parseInt(item.quantity, 10) || 1),
            equipped: Boolean(item.equipped)
        }));

    inventory.properties = Array.isArray(inventory.properties)
        ? inventory.properties
            .filter(item => item && typeof item === 'object' && item.itemId)
            .map(item => ({
                ...item,
                instanceId: item.instanceId || gerarInstanceId(),
                quantity: Math.max(1, Number.parseInt(item.quantity, 10) || 1)
            }))
        : [];
}

function garantirEstruturaMercado(character) {
    if (!character.market || typeof character.market !== 'object' ||
        Array.isArray(character.market)) {

        character.market = {};
    }

    const market = character.market;
    market.selectedMerchant = typeof market.selectedMerchant === 'string'
        ? market.selectedMerchant
        : 'mercado_geral';
    market.stock = market.stock && typeof market.stock === 'object' &&
        !Array.isArray(market.stock) ? market.stock : {};
    market.cart = Array.isArray(market.cart) ? market.cart : [];
    market.transactionHistory = Array.isArray(market.transactionHistory)
        ? market.transactionHistory.slice(-200).map(transacao => ({
            ...transacao,
            merchantId: transacao?.merchantId || 'desconhecido',
            merchantName: transacao?.merchantName || 'Comerciante desconhecido',
            resultingBalanceCp: Number.isFinite(
                Number(transacao?.resultingBalanceCp)
            ) ? Number(transacao.resultingBalanceCp) : null
        }))
        : [];
}

export function saveState(){

    localStorage.setItem(KEY, JSON.stringify(state));

}

export function loadState(){

    const data = localStorage.getItem(KEY);

    if(!data) return;

    const saved = JSON.parse(data);

    for(const [key, value] of Object.entries(saved)){

        if(key !== 'character' && key !== 'costs' &&
            value !== undefined){

            state[key] = value;
        }
    }

    const savedCharacter = saved.character ?? {};

    for(const [key, value] of Object.entries(savedCharacter)){

        if(key !== 'attributes' && key !== 'proficiencies' &&
            value !== undefined){

            state.character[key] = value;
        }
    }

    const attrs = savedCharacter.attributes;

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

    garantirEstruturaCombate(
        state.character,
        savedCharacter.currentHp,
        Boolean(savedCharacter.combat &&
            typeof savedCharacter.combat === 'object')
    );

    delete state.character.currentHp;
    garantirEstruturaInventario(state.character, savedCharacter.currency);
    garantirEstruturaMercado(state.character);
    normalizarEstruturaDeTalentos(state.character);

    const proficiencies = garantirEstruturaProficiencias(
        state.character
    );

    const savedProficiencies = savedCharacter.proficiencies;

    if(savedProficiencies &&
        typeof savedProficiencies === 'object'){

        for(const key of ['skills', 'tools', 'weapons', 'armors']){

            if(Array.isArray(savedProficiencies[key])){

                proficiencies[key] = [
                    ...new Set(savedProficiencies[key])
                ];
            }
        }

        const sources = savedProficiencies.sources;

        if(sources && typeof sources === 'object'){

            for(const [source, sourceData] of Object.entries(sources)){

                const existingSource = proficiencies.sources[source] || {};

                proficiencies.sources[source] = {
                    ...existingSource,
                    ...sourceData,
                    skills: Array.isArray(sourceData?.skills)
                        ? [...new Set(sourceData.skills)]
                        : (existingSource.skills || []),
                    tools: Array.isArray(sourceData?.tools)
                        ? [...new Set(sourceData.tools)]
                        : (existingSource.tools || []),
                    weapons: Array.isArray(sourceData?.weapons)
                        ? [...new Set(sourceData.weapons)]
                        : (existingSource.weapons || []),
                    armors: Array.isArray(sourceData?.armors)
                        ? [...new Set(sourceData.armors)]
                        : (existingSource.armors || [])
                };
            }
        }
    }

    garantirEstruturaProficiencias(state.character);

    const skillsDasFontes = Object.values(proficiencies.sources)
        .flatMap(source => source.skills || []);

    const skillsSemFonte = proficiencies.skills.filter(skill =>
        !skillsDasFontes.includes(skill)
    );

    if(skillsSemFonte.length){

        const legacySkills = proficiencies.sources.legacy?.skills || [];

        proficiencies.sources.legacy = {
            ...proficiencies.sources.legacy,
            skills: [...new Set([...legacySkills, ...skillsSemFonte])]
        };
    }

    const { languages } = garantirEstruturasDeBeneficios(
        state.character
    );

    const ferramentasDasFontes = Object.values(proficiencies.sources)
        .flatMap(source => source.tools || []);

    const ferramentasSemFonte = proficiencies.tools.filter(tool =>
        !ferramentasDasFontes.includes(tool)
    );

    if(ferramentasSemFonte.length){

        const legacy = proficiencies.sources.legacy || {};
        const legacyTools = legacy.tools || [];

        proficiencies.sources.legacy = {
            ...legacy,
            tools: [...new Set([...legacyTools, ...ferramentasSemFonte])]
        };
    }

    for(const key of ['skills', 'tools', 'weapons', 'armors']){
        if(!Array.isArray(proficiencies.sources.legacy?.[key])){
            proficiencies.sources.legacy = {
                ...proficiencies.sources.legacy,
                [key]: []
            };
        }
    }

    for(const tipo of ['weapons', 'armors']){
        const valoresDasFontes = Object.values(proficiencies.sources)
            .flatMap(source => source[tipo] || []);
        const valoresSemFonte = proficiencies[tipo].filter(valor =>
            !valoresDasFontes.includes(valor)
        );

        if(valoresSemFonte.length){
            proficiencies.sources.legacy[tipo] = [
                ...new Set([
                    ...proficiencies.sources.legacy[tipo],
                    ...valoresSemFonte
                ])
            ];
        }
    }

    const idiomasDasFontes = Object.values(languages.sources)
        .flat();

    const idiomasSemFonte = languages.all.filter(idioma =>
        !idiomasDasFontes.includes(idioma)
    );

    if(idiomasSemFonte.length){

        const idiomasLegados = languages.sources.legacy || [];

        languages.sources.legacy = [
            ...new Set([...idiomasLegados, ...idiomasSemFonte])
        ];
    }

    reconstruirPericias(proficiencies);
    reconstruirFerramentas(proficiencies);
    reconstruirArmas(proficiencies);
    reconstruirArmaduras(proficiencies);
    reconstruirIdiomas(languages);
}

export function resetState(){

    localStorage.removeItem(KEY);

    for(const key of Object.keys(state)){
        delete state[key];
    }

    Object.assign(state, criarEstadoInicial());
    saveState();
}
