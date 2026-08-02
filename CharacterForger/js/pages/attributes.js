import state from "../state.js";

export default function () {

    return `

        <div class="stats-header">

    <div class="info-card">

        <h3>Point Buy</h3>

        <p><strong>Pontos Restantes:</strong> <span id="remaining">27</span> / 27</p>

        <p><strong>Pontos Gastos:</strong> <span id="spent">0</span></p>

        <div class="progress">

            <div class="progress-bar" id="progressBar"></div>

        </div>

        <button id="resetAttributes" class="reset-btn">
            Resetar
        </button>

        <button id="standardArray" class="secondary-btn">
        Standard Array
        </button>

        <button id="rollStats" class="secondary-btn">
        🎲 Rolar Dados
        </button>

        <div id="rollResults" class="roll-results"></div>

    </div>

</div>

        <div class="attribute-grid">

            ${attributeCard("str", "Força")}
            ${attributeCard("dex", "Destreza")}
            ${attributeCard("con", "Constituição")}
            ${attributeCard("int", "Inteligência")}
            ${attributeCard("wis", "Sabedoria")}
            ${attributeCard("cha", "Carisma")}

        </div>

    `;

}

function attributeCard(id, nome){

    return `

    <div class="attribute-card">

        <h2>${nome}</h2>

        <div class="attribute-value" id="${id}">
            8
        </div>

        <div class="modifier">
            Modificador
            <span id="${id}Mod">-1</span>
        </div>

        <div class="species-bonus" id="${id}Species"></div>

        <button
            type="button"
            class="attribute-roll-button"
            data-attribute="${id}"
            aria-label="Rolar teste de ${nome}">
            <i class="fa-solid fa-dice-d20"></i>
            Rolar
        </button>

        <div
            class="attribute-roll-result"
            data-attribute-roll-result="${id}"
            aria-live="polite"></div>

        <div class="cost">
            Custo
            <span id="${id}Cost">0</span>
        </div>

        <div class="buttons">

            <button class="minus" data-attr="${id}">-</button>

            <button class="plus" data-attr="${id}">+</button>
            
             

        </div>

    </div>

    `;

}
