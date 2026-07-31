import home from './pages/home.js';
import attributes from "./pages/attributes.js";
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
    species,
    classes,
    background,
    feats,
    equipment,
    spells,
    summary
};

export function loadPage(page){

    const content =
        document.getElementById('content');

    content.innerHTML = pages[page]();

    // menu ativo
    document
        .querySelectorAll('nav li')
        .forEach(item => {

            item.classList.remove('active');

            if(item.dataset.page === page){

                item.classList.add('active');

            }

        });

    // inicializa páginas específicas
    switch(page){

        case 'home':

            import('./homeController.js')
                .then(module => module.initHome());

            break;

        case 'attributes':

            import('./pointbuy.js')
                .then(module => module.initPointBuy());

            break;

        case 'species':

            import('./speciesController.js')
                .then(module => module.initSpecies());

            break;

        case 'classes':

            import('./classController.js')
                .then(module => module.initClasses());

            break;

        case 'summary':

            import('./summaryController.js')
                .then(module => module.initSummary());

            break;

    }

}