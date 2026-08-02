export function criarEstadoInicial() {
    return {

    points: 27,

    spent: 0,

    costs: {
        8: 0,
        9: 1,
        10: 2,
        11: 3,
        12: 4,
        13: 5,
        14: 7,
        15: 9
    },

    character: {

        name: "",

        level: 1,

        combat: {
            currentHp: null,
            temporaryHp: 0,
            hpLevels: {}
        },

        inventory: {
            items: [],
            properties: [],
            currency: { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 }
        },

        market: {
            selectedMerchant: 'mercado_geral',
            stock: {},
            cart: [],
            transactionHistory: []
        },

        species: null,

        class: null,

        background: null,

        feats: { selected: [], manualLimit: 1, choices: {}, sources: { class: [], background: [], species: [], manual: [], legacy: [] } },

        proficiencies: {
            skills: [],
            tools: [],
            weapons: [],
            armors: [],
            sources: {
                background: {
                    skills: [],
                    tools: [],
                    weapons: [],
                    armors: []
                },
                class: {
                    skills: [],
                    tools: [],
                    weapons: [],
                    armors: []
                },
                legacy: {
                    skills: [],
                    tools: [],
                    weapons: [],
                    armors: []
                }
            }
        },

        languages: {
            all: [],
            sources: {
                background: [],
                species: [],
                class: []
            }
        },

        attributes: {
            str: { base: 8, species: 0 },
            dex: { base: 8, species: 0 },
            con: { base: 8, species: 0 },
            int: { base: 8, species: 0 },
            wis: { base: 8, species: 0 },
            cha: { base: 8, species: 0 }
        }

    }

    };
}

const state = criarEstadoInicial();

export default state;
