import home from './pages/home.js';
import attributes from "./pages/attributes.js";
import skills from "./pages/skills.js";
import combat from "./pages/combat.js";
import species from "./pages/species.js";
import classes from "./pages/classes.js";
import background from "./pages/background.js";
import feats from "./pages/feats.js";
import equipment from "./pages/equipment.js";
import spells from "./pages/spells.js";
import summary from "./pages/summary.js";

const pages = {
    home,
    attributes,
    skills,
    combat,
    species,
    classes,
    background,
    feats,
    equipment,
    spells,
    summary
};

export function loadPage(page){

    console.log("Página solicitada:", page);

    const content =
        document.getElementById("content");

    console.log("Função encontrada:", pages[page]);

    content.innerHTML = pages[page]();

    // Menu ativo
    document
        .querySelectorAll("nav li")
        .forEach(item => {

            item.classList.remove("active");

            if(item.dataset.page === page){

                item.classList.add("active");

            }

        });

    // Inicializa páginas específicas
    switch(page){

        case "home":

            import("./controllers/homeController.js")
                .then(module => module.initHome());

            break;

        case "attributes":

            import("./controllers/pointbuyController.js")
                .then(module => module.initPointBuy());

            break;

        case "skills":

            import("./controllers/skillsController.js")
                .then(module => module.initSkills());

            break;

        case "combat":

            import("./controllers/combatController.js")
                .then(module => module.initCombat());

            break;

        case "species":

            import("./controllers/speciesController.js")
                .then(module => module.initSpecies());

            break;

        case "classes":

            import("./controllers/classController.js")
                .then(module => module.initClasses());

            break;

        case "background":

            import("./controllers/backgroundController.js")
                .then(module => module.initBackground());

            break;

        case "equipment":

            import("./controllers/equipmentController.js")
                .then(module => module.initEquipment());

            break;

        case "feats":
            import("./controllers/featsController.js").then(module => module.initFeats());
            break;

        case "summary":

            import("./controllers/summaryController.js")
                .then(module => module.initSummary());

            break;

    }

}
