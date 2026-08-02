export default function(){

    return `

    <div class="card">

        <h2>Classe</h2>

        <div class="form-group">

            <label>Escolha sua classe</label>

            <select id="classSelect">
                <option value="">Selecione</option>
            </select>

        </div>

        <div id="classInfo" class="species-info">

            <p>Selecione uma classe para ver os detalhes.</p>

        </div>

        <section id="classSkills" class="class-skills" hidden>

            <h3>Perícias de Classe</h3>

            <div id="classSkillsOptions" class="class-skills-options"></div>

            <p id="classSkillsCounter" class="class-skills-counter"></p>

        </section>

    </div>

    `;
}
