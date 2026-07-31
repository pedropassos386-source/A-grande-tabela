import state from '../state.js';

export default function(){

    return `

    <div class="card">

        <h2>Espécie</h2>

        <div class="form-group">

            <label>Escolha sua espécie</label>

            <select id="speciesSelect">
                <option value="">Selecione</option>
            </select>

        </div>

        <div id="speciesInfo" class="species-info">

            <p>Selecione uma espécie para ver os detalhes.</p>

        </div>

    </div>

    `;
}