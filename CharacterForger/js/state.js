const state = {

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

        species: null,

        class: null,

        background: null,

        attributes: {
            str: { base: 8, species: 0 },
            dex: { base: 8, species: 0 },
            con: { base: 8, species: 0 },
            int: { base: 8, species: 0 },
            wis: { base: 8, species: 0 },
            cha: { base: 8, species: 0 }
        }

    }

}

export default state;