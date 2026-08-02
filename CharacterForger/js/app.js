import { loadPage } from "./router.js";
import { loadState } from './services/storage.js';

loadState();

const titulo = document.querySelector("header h1");

document
.querySelectorAll(".sidebar li")
.forEach(item => {

    item.addEventListener("click", () => {

        document
        .querySelectorAll(".sidebar li")
        .forEach(li => li.classList.remove("active"));

        item.classList.add("active");

        const texto = item.querySelector("span");

        titulo.textContent =
            texto
                ? texto.textContent
                : item.textContent.trim();

        loadPage(item.dataset.page);

    });

});

loadPage('home');