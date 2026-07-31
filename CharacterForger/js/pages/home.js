import state from '../state.js';


export default function(){

    return `

    <div class="card">

        <h2>🏠 Início</h2>

        <p>A Home está funcionando!</p>

        <div class="form-group">

            <label>Nome</label>

            <input
                type="text"
                id="characterName"
                value="${state.character.name}">

        </div>

        <div class="form-group">

            <label>Nível</label>

            <input
                type="number"
                id="characterLevel"
                value="${state.character.level}">

        </div>

    </div>

    `;

}