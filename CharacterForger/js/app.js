import { loadPage } from "./router.js";
import { loadState } from './storage.js';

loadState();

const titulo = document.querySelector("header h1");

document.querySelectorAll(".sidebar li").forEach(item=>{

    item.addEventListener("click",()=>{

        document
        .querySelectorAll(".sidebar li")
        .forEach(li=>li.classList.remove("active"));

        item.classList.add("active");

        titulo.textContent = item.querySelector("span").textContent;

        loadPage(item.dataset.page);

    });

});

loadPage('home');