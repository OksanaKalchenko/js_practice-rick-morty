const cardsContainer = document.querySelector(".container");
const input = document.querySelector(".form__input");

const previousButton = document.querySelector("#prevBtn");
const nextButton = document.querySelector("#nextBtn");
const pageInfo = document.querySelector("#pageInfo");

const error = document.querySelector(".error");
const loader = document.querySelector(".loading");

const characterJson = document.querySelector(".character-json");

let currentPage = 1;
let totalPages = 1;
let currentSearch = "";

let debounce;

let charactersHistory = [];

function search(name, page = 1) {
  error.classList.add("no_visible");
  error.textContent = "";

  loader.classList.remove("no_visible");

  return fetch(
    `https://rickandmortyapi.com/api/character/?name=${encodeURIComponent(
      name,
    )}&page=${page}`,
  )
    .then((res) => {
      if (res.ok) {
        return res.json();
      }

      if (res.status === 404) {
        return Promise.reject("Нет результатов");
      }
      return Promise.reject("Ошибка");
    })
    .then((data) => {
      charactersHistory = data.results;
      totalPages = data.info.pages;
      renderCards(data.results);
      updatePagination();
    })
    .catch((error) => renderError(error))
    .finally(() => loader.classList.add("no_visible"));
}

function updatePagination() {
  pageInfo.classList.remove("no_visible");
  pageInfo.textContent = `Страница ${currentPage} из ${totalPages}`;

  previousButton.disabled = false;
  nextButton.disabled = false;

  if (currentPage === 1) {
    previousButton.disabled = true;
  } else if (currentPage === totalPages) {
    nextButton.disabled = true;
  }
}

function renderError(err) {
  cardsContainer.innerHTML = "";

  error.textContent = err;
  error.classList.remove("no_visible");

  previousButton.disabled = true;
  nextButton.disabled = true;

  pageInfo.classList.add("no_visible");
}

function renderCards(characters) {
  cardsContainer.innerHTML = "";

  characters.forEach((character) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.id = character.id;

    const cardImage = document.createElement("img");
    cardImage.classList.add("card__image");
    cardImage.src = character.image;

    const cardName = document.createElement("h2");
    cardName.classList.add("card__name");
    cardName.textContent = character.name;

    card.append(cardImage, cardName);
    cardsContainer.append(card);
  });
}

input.addEventListener("input", (event) => {
  const value = event.target.value.trim();
  currentSearch = value;
  currentPage = 1;
  clearTimeout(debounce);

  if (!value) {
    cardsContainer.innerHTML = "";

    error.classList.add("no_visible");
    error.textContent = "";

    pageInfo.classList.add("no_visible");
    previousButton.disabled = true;
    nextButton.disabled = true;

    return;
  }

  debounce = setTimeout(() => {
    search(value, currentPage);
  }, 400);
});

previousButton.addEventListener("click", () => {
  if (currentPage <= 1) return;

  currentPage--;

  search(currentSearch, currentPage);
});

nextButton.addEventListener("click", () => {
  if (currentPage >= totalPages) return;

  currentPage++;

  search(currentSearch, currentPage);
});

cardsContainer.addEventListener("click", (event) => {
  const card = event.target.closest(".card");

  if (!card) return;

  const id = Number(card.dataset.id);

  const character = charactersHistory.find((character) => character.id === id);

  characterJson.textContent = JSON.stringify(character, null, 2);
});
