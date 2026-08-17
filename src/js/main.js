/**
 * NutriPlan - Main Entry Point
 *
 * This is the main entry point for the application.
 * Import your modules and initialize the app here.
 */
// let id = "f7dd4403-a274-40e3-a04f-f56cd7581d2e";
let allRecipes = document.getElementById("allRecipes");
let foodlog = document.getElementById("foodlog");
let products = document.getElementById("products");
let searchFiltersSection = document.getElementById("search-filters-section");
let mealCategoriesSection = document.getElementById("meal-categories-section");
let allRecipesSection = document.getElementById("all-recipes-section");
let foodlogSection = document.getElementById("foodlog-section");
let productsSection = document.getElementById("products-section");
let mealDetailSection = document.getElementById("meal-details");
let backToMealsBtn = document.getElementById("back-to-meals-btn");
let searchInput = document.getElementById("search-input");
let recipesCount = document.querySelector("#recipes-count span");
let logMealModal = document.getElementById("log-meal-modal");
let logMealBtn = document.getElementById("log-meal-btn");
let canceLogMeal = document.getElementById("cancel-log-meal");
let allRecipesAncore = document.querySelector("#allRecipes a");
let foodlogAncore = document.querySelector("#foodlog a");
let productsAncore = document.querySelector("#products a");
let loggedItemsList = document.getElementById("logged-items-list");
let confirmLogMeal = document.getElementById("confirm-log-meal");
let numberOfLoggedMeals = document.getElementById("numberOfLoggedMeals");
let loadingOverlay = document.getElementById("app-loading-overlay");
let productsGrid = document.getElementById("products-grid");
let productSearchInput = document.getElementById("product-search-input");
let barcodeSearchInput = document.getElementById("barcode-input");
let lookupBtn = document.getElementById("lookup-barcode-btn");

let recipeCards = [];
let categories = [];
let categoriesCards = [];
let recipes = [];
let areas = [];
let selectedRecipe = {};
let loggedMeals = JSON.parse(localStorage.getItem("loggedMeals")) || [];
let nutritionData = null;
let totalCalOfMeals = 0;
let allProducts = null;
let defultCat = "snacks";
let searchResults = [];
let loggedproduct = JSON.parse(localStorage.getItem("loggedproduct")) || [];
displayLoggedMeals();

function showLoading() {
  loadingOverlay.style.display = "flex";
}

function hideLoading() {
  loadingOverlay.style.display = "none";
}
async function getCategories() {
  showLoading();
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/meals/categories`,
  );
  let data = await response.json();
  categories = data.results;
  //   console.log(data);
  displayCategories();
  hideLoading();
}

function displayCategories() {
  let box = ``;
  for (let i = 0; i < 12; i++) {
    box += ` <div
              class="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
              data-category="${categories[i].name}"
            >
              <div class="flex items-center gap-2.5">
                <div
                  class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm"
                >
                 <img src="${categories[i].thumbnail}" alt="">
                </div>
                <div>
                  <h3 class="text-sm font-bold text-gray-900">${categories[i].name}</h3>
                </div>
              </div>
            </div>`;
  }
  document.getElementById("categories-grid").innerHTML = box;

  categoryClick();
}
getCategories();
async function getRecipes(categoryName) {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/meals/filter?category=${categoryName}&page=1&limit=25`,
  );
  let data = await response.json();
  recipes = data.results;
  console.log(recipes);

  displayRecipes();
}
getRecipes("Chicken");
function displayRecipes(recipesToDisplay = recipes) {
  recipesCount.innerHTML = recipesToDisplay.length;
  let box = ``;
  if (recipesToDisplay.length === 0) {
    box = `
      <div class="col-span-full flex flex-col items-center justify-center py-16 text-center">
        <div class="bg-gray-100 rounded-full p-6 mb-4">
          <i class="fa-solid fa-magnifying-glass text-gray-400 text-3xl"></i>
        </div>

        <p class="text-gray-500 text-lg">
          No recipes found. Try a different search term.
        </p>
      </div>
    `;

    document.getElementById("recipes-grid").innerHTML = box;
    return;
  }
  for (let i = 0; i < recipesToDisplay.length; i++) {
    box += `<div
              class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
              data-meal-id="${recipesToDisplay[i].id}"
            >
              <div class="relative h-48 overflow-hidden">
                <img
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  src="${recipesToDisplay[i].thumbnail}"
                  alt="Teriyaki Chicken Casserole"
                  loading="lazy"
                />
                <div class="absolute bottom-3 left-3 flex gap-2">
                  <span
                    class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700"
                  >
                    ${recipesToDisplay[i].category}
                  </span>
                  <span
                    class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white"
                  >
                    ${recipesToDisplay[i].area}
                  </span>
                </div>
              </div>
              <div class="p-4">
                <h3
                  class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1"
                >
                  ${recipesToDisplay[i].name}
                </h3>
                <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                 ${recipesToDisplay[i].instructions}
                </p>
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-gray-900">
                    <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                   ${recipesToDisplay[i].category}
                  </span>
                  <span class="font-semibold text-gray-500">
                    <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                    ${recipesToDisplay[i].area}
                  </span>
                </div>
              </div>
            </div>`;
  }
  document.getElementById("recipes-grid").innerHTML = box;
  recipeCards = document.querySelectorAll(".recipe-card");
  getRecipeDetails();
}

function categoryClick() {
  categoriesCards = document.querySelectorAll(".category-card");
  for (let i = 0; i < categoriesCards.length; i++) {
    categoriesCards[i].addEventListener("click", function () {
      let categoryName = categoriesCards[i].getAttribute("data-category");

      getRecipes(categoryName);
    });
  }
}

async function searchRecipes(searchValue) {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/meals/search?q=${encodeURIComponent(searchValue)}&page=1&limit=25`,
  );

  let data = await response.json();

  recipes = data.results;

  displayRecipes();
}

searchInput.addEventListener("input", function () {
  let searchValue = this.value.trim();

  if (searchValue !== "") {
    searchRecipes(searchValue);
  }
});
async function getAllAreas() {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/meals/areas`,
  );
  let data = await response.json();
  areas = data.results;

  displayAllAreas();
}
function displayAllAreas() {
  let box = ``;
  for (let i = 0; i < 10; i++) {
    box += ` <button
              class="area-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all"
            >
              ${areas[i].name}
            </button>`;
  }
  document.getElementById("areasBtns").innerHTML += box;
  areaClick();
}

function areaClick() {
  let areasBtns = document.querySelectorAll("#areasBtns .area-btn");

  for (let i = 0; i < areasBtns.length; i++) {
    areasBtns[i].addEventListener("click", function (e) {
      for (let j = 0; j < areasBtns.length; j++) {
        areasBtns[j].classList.remove("bg-emerald-600", "text-white");
        areasBtns[j].classList.add("bg-gray-100", "text-gray-700");
      }
      this.classList.remove("bg-gray-100", "text-gray-700");
      this.classList.add("bg-emerald-600", "text-white");

      let areaName = this.textContent.trim();
      if (areaName === "All Recipes") {
        displayRecipes();
        return;
      }

      let filteredRecipes = recipes.filter(function (recipe) {
        return recipe.area === areaName;
      });
      displayRecipes(filteredRecipes);
    });
  }
}

getAllAreas();

function getRecipeDetails() {
  for (let i = 0; i < recipeCards.length; i++) {
    recipeCards[i].addEventListener("click", function (e) {
      searchFiltersSection.style.display = "none";
      mealCategoriesSection.style.display = "none";
      allRecipesSection.style.display = "none";
      mealDetailSection.style.display = "block";
      let mealId = this.getAttribute("data-meal-id");

      selectedRecipe = recipes.find(function (recipe) {
        return recipe.id === mealId;
      });
      analyzeNutrition();
      displayDetaliedRecipe();
    });
  }
}
backToMealsBtn.addEventListener("click", function (e) {
  searchFiltersSection.style.display = "block";
  mealCategoriesSection.style.display = "block";
  allRecipesSection.style.display = "block";
  mealDetailSection.style.display = "none";
});

async function displayDetaliedRecipe() {
  let data = await analyzeNutrition();
  nutritionData = data;

  let detalilsImgHero = document.getElementById("detalilsImgHero");
  let youtubeVideo = document.getElementById("youtubeVideo");

  let videoId = new URL(selectedRecipe.youtube).searchParams.get("v");

  youtubeVideo.src = `https://www.youtube.com/embed/${videoId}`;

  detalilsImgHero.innerHTML = `
    <div class="relative h-80 md:h-96">
              <img
                id="detalilsImg"
                src="${selectedRecipe.thumbnail}"
                alt="${selectedRecipe.name}""
                class="w-full h-full object-cover"
              />
              <div
                class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
              ></div>
              <div class="absolute bottom-0 left-0 right-0 p-8">
                <div class="flex items-center gap-3 mb-3">
                  <span
                    class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full"
                    >${selectedRecipe.category}"</span
                  >
                  <span
                    class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full"
                    >${selectedRecipe.area}"</span
                  >
                  <span
                    class="px-3 py-1 bg-purple-500 text-white text-sm font-semibold rounded-full"
                    >Casserole</span
                  >
                </div>
                <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">
                  ${selectedRecipe.name}"
                </h1>
                <div class="flex items-center gap-6 text-white/90">
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-clock"></i>
                    <span>30 min</span>
                  </span>
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-utensils"></i>
                    <span id="hero-servings">4 servings</span>
                  </span>
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-fire"></i>
                    <span id="hero-calories">485 cal/serving</span>
                  </span>
                </div>
              </div>
            </div>`;

  let numOfIngredients = document.getElementById("numOfIngredients");
  numOfIngredients.innerHTML = selectedRecipe.ingredients.length;
  displayIngresientsOfSelectedRecipe();
  displayInstructionsOfSelectedRecipe();
  let heroCalories = document.getElementById("hero-calories");
  let caloriesPerServing = document.getElementById("caloriesPerServing");
  let totalCalories = document.getElementById("totalCalories");
  heroCalories.innerHTML = `${data.data.perServing.calories} cal/serving `;
  caloriesPerServing.innerHTML = data.data.perServing.calories;
  totalCalories.innerHTML = data.data.totals.calories;
  displayAnalsysBars();
  let modalProtein = document.getElementById("modal-protein");
  modalProtein.innerHTML = `${data.data.perServing.protein}g`;
  let modalCalories = document.getElementById("modal-calories");
  modalCalories.innerHTML = `${data.data.perServing.calories}g`;
  let modalCarbs = document.getElementById("modal-carbs");
  modalCarbs.innerHTML = `${data.data.perServing.carbs}g`;
  let modalFat = document.getElementById("modal-fat");
  modalFat.innerHTML = `${data.data.perServing.fat}g`;
  let mealServings = document.getElementById("meal-servings");
  mealServings.value = data.data.servings;
}
function displayIngresientsOfSelectedRecipe() {
  let ingredients = document.getElementById("ingredients");
  let box = "";
  for (let i = 0; i < selectedRecipe.ingredients.length; i++) {
    box += ` <div
                    class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"
                    />
                    <span class="text-gray-700">
                      <span class="font-medium text-gray-900">${selectedRecipe.ingredients[i].measure}</span> ${selectedRecipe.ingredients[i].ingredient}
                    </span>
                  </div>`;
  }
  ingredients.innerHTML = box;
}
function displayInstructionsOfSelectedRecipe() {
  let instructions = document.getElementById("instructions");
  let box = "";
  for (let i = 0; i < selectedRecipe.instructions.length; i++) {
    box += `  <div
                    class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <div
                      class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0"
                    >
                      ${i + 1}
                    </div>
                    <p class="text-gray-700 leading-relaxed pt-2">
                     ${selectedRecipe.instructions[i]}
                    </p>
                  </div>`;
  }
  instructions.innerHTML = box;
}
function displayAnalsysBars() {
  document.getElementById("analsysBars").innerHTML =
    `  <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
                        <span class="text-gray-700">Protein</span>
                      </div>
                      <span class="font-bold text-gray-900">${nutritionData.data.perServing.protein}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-emerald-500 h-2 rounded-full"
                        style="width: ${(nutritionData.data.perServing.protein / nutritionData.data.totals.protein) * 100}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span class="text-gray-700">Carbs</span>
                      </div>
                      <span class="font-bold text-gray-900">${nutritionData.data.perServing.carbs}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-blue-500 h-2 rounded-full"
                        style="width: ${(nutritionData.data.perServing.carbs / nutritionData.data.totals.carbs) * 100}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-purple-500"></div>
                        <span class="text-gray-700">Fat</span>
                      </div>
                      <span class="font-bold text-gray-900">${nutritionData.data.perServing.fat}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-purple-500 h-2 rounded-full"
                        style="width: ${(nutritionData.data.perServing.fat / nutritionData.data.totals.fat) * 100}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-orange-500"></div>
                        <span class="text-gray-700">Fiber</span>
                      </div>
                      <span class="font-bold text-gray-900">${nutritionData.data.perServing.fiber}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-orange-500 h-2 rounded-full"
                        style="width: ${(nutritionData.data.perServing.fiber / nutritionData.data.totals.fiber) * 100}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-pink-500"></div>
                        <span class="text-gray-700">Sugar</span>
                      </div>
                      <span class="font-bold text-gray-900">${nutritionData.data.perServing.sugar}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-pink-500 h-2 rounded-full"
                        style="width: ${(nutritionData.data.perServing.sugar / nutritionData.data.totals.sugar) * 100}%"
                      ></div>
                    </div>`;
}

logMealBtn.addEventListener("click", function () {
  logMealModal.style.display = "flex";
  let logMealImg = document.getElementById("logMealImg");
  logMealImg.src = selectedRecipe.thumbnail;
});
canceLogMeal.addEventListener("click", function () {
  logMealModal.style.display = "none";
});

foodlog.addEventListener("click", function () {
  searchFiltersSection.style.display = "none";
  mealCategoriesSection.style.display = "none";
  allRecipesSection.style.display = "none";
  mealDetailSection.style.display = "none";
  foodlogSection.style.display = "block";
  productsSection.style.display = "none";
  foodlogAncore.classList.add("bg-emerald-50", "text-emerald-700");
  allRecipesAncore.classList.remove("bg-emerald-50", "text-emerald-700");
  productsAncore.classList.remove("bg-emerald-50", "text-emerald-700");
  foodlogAncore.classList.remove("text-gray-600", "hover:bg-gray-50");
  document.getElementById("headerName").innerHTML = "Food Log";
  document.getElementById("disHeader").innerHTML =
    "Track your daily nutrition and food intake";
});
allRecipes.addEventListener("click", function () {
  searchFiltersSection.style.display = "block";
  mealCategoriesSection.style.display = "block";
  allRecipesSection.style.display = "block";
  mealDetailSection.style.display = "none";
  foodlogSection.style.display = "none";
  productsSection.style.display = "none";

  allRecipesAncore.classList.add("bg-emerald-50", "text-emerald-700");
  foodlogAncore.classList.remove("bg-emerald-50", "text-emerald-700");
  productsAncore.classList.remove("bg-emerald-50", "text-emerald-700");
  allRecipesAncore.classList.remove("text-gray-600", "hover:bg-gray-50");

  document.getElementById("headerName").innerHTML = "Meals & Recipes";
  document.getElementById("disHeader").innerHTML =
    "Discover delicious and nutritious recipes tailored for you";
});
products.addEventListener("click", function () {
  searchFiltersSection.style.display = "none";
  mealCategoriesSection.style.display = "none";
  allRecipesSection.style.display = "none";
  mealDetailSection.style.display = "none";
  foodlogSection.style.display = "none";
  productsSection.style.display = "block";
  productsAncore.classList.add("bg-emerald-50", "text-emerald-700");
  foodlogAncore.classList.remove("bg-emerald-50", "text-emerald-700");
  allRecipesAncore.classList.remove("bg-emerald-50", "text-emerald-700");
  productsAncore.classList.remove("text-gray-600", "hover:bg-gray-50");

  document.getElementById("headerName").innerHTML = "Product Scanner";
  document.getElementById("disHeader").innerHTML =
    "Search packaged foods by name or barcode";
});
confirmLogMeal.addEventListener("click", async function () {
  await analyzeNutrition();
  loggedMeals.push({
    ...selectedRecipe,
    nutrition: nutritionData.data,
    loggedTime: new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }),
  });
  logMealModal.style.display = "none";
  Swal.fire({
    icon: "success",
    title: "Meal Logged",
    html: `
    <p>
      ${selectedRecipe.name} (${nutritionData.data.servings} serving) has been added to your
      <br>
      daily log.
    </p>

    <strong style="color: #059669;">
      +${nutritionData.data.totals.calories} calories
    </strong>
  `,
    timer: 1500,
    showConfirmButton: false,
  });
  localStorage.setItem("loggedMeals", JSON.stringify(loggedMeals));
  displayLoggedMeals();
});
function displayLoggedMeals() {
  let box = "";
  if (loggedMeals.length === 0 && loggedproduct.length === 0) {
    loggedItemsList.innerHTML = `
     <div class="text-center py-8 text-gray-500">
                  <i
                    class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"
                  ></i>
                  <p class="font-medium">No meals logged today</p>
                  <p class="text-sm">
                    Add meals from the Meals page or scan products
                  </p>
                </div>
    `;
    return;
  }
  let currentTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  for (let i = 0; i < loggedMeals.length; i++) {
    box += `
      <div class="space-y-3 max-h-96 overflow-y-auto">
                  <div
                    class="flex items-center justify-between bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all"
                  >
                    <div class="flex items-center gap-4">
                      <img
                        src="${loggedMeals[i].thumbnail}"
                        alt=" Bubble &amp; Squeak"
                        class="w-14 h-14 rounded-xl object-cover"
                      />
                      <div>
                        <p class="font-semibold text-gray-900">
                          Bubble &amp; Squeak
                        </p>
                        <p class="text-sm text-gray-500">
                          ${loggedMeals[i].nutrition.servings} serving 
                          <span class="mx-1">•</span>
                          <span class="text-emerald-600">Recipe</span>
                        </p>
                        <p class="text-xs text-gray-400 mt-1">${currentTime}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-4">
                      <div class="text-right">
                        <p class="text-lg font-bold text-emerald-600">${loggedMeals[i].nutrition.perServing.calories}g C</p>
                        <p class="text-xs text-gray-500">kcal</p>
                      </div>
                      <div class=" md:flex gap-2 text-xs text-gray-500">
                        <span class="px-2 py-1 bg-blue-50 rounded">${loggedMeals[i].nutrition.perServing.protein}g P</span>
                        <span class="px-2 py-1 bg-amber-50 rounded">${loggedMeals[i].nutrition.perServing.carbs}g C</span>
                        <span class="px-2 py-1 bg-purple-50 rounded"
                          >${loggedMeals[i].nutrition.perServing.fat}g F</span
                        >
                      </div>
                      <button
                        class="remove-foodlog-item text-gray-400 hover:text-red-500 transition-all p-2"
                         data-index="${i}"
                        fdprocessedid="dn2a28"
                      >
                        <i data-fa-i2svg=""
                          ><svg
                            class="svg-inline--fa fa-trash-can"
                            data-prefix="fas"
                            data-icon="trash-can"
                            role="img"
                            viewBox="0 0 448 512"
                            aria-hidden="true"
                            data-fa-i2svg=""
                          >
                            <path
                              fill="currentColor"
                              d="M136.7 5.9C141.1-7.2 153.3-16 167.1-16l113.9 0c13.8 0 26 8.8 30.4 21.9L320 32 416 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l96 0 8.7-26.1zM32 144l384 0 0 304c0 35.3-28.7 64-64 64L96 512c-35.3 0-64-28.7-64-64l0-304zm88 64c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24z"
                            ></path></svg
                        ></i>
                      </button>
                    </div>
                  </div>
                </div>
    `;
  }

  loggedItemsList.innerHTML = box;
  numberOfLoggedMeals.innerHTML = loggedMeals.length;

  localStorage.setItem("loggedMeals", JSON.stringify(loggedMeals));
  updateNutritionProgress();
  console.log(loggedMeals);
  displayLoggedProducts();
}
function displayLoggedProducts() {
  let box = "";
  let currentTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  for (let i = 0; i < loggedproduct.length; i++) {
    box += `
      <div class="space-y-3 max-h-96 overflow-y-auto">
                  <div
                    class="flex items-center justify-between bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all"
                  >
                    <div class="flex items-center gap-4">
                      <img
                        src="${loggedproduct[i].image}"
                        alt=" Bubble &amp; Squeak"
                        class="w-14 h-14 rounded-xl object-cover"
                      />
                      <div>
                        <p class="font-semibold text-gray-900">
                          Bubble &amp; Squeak
                        </p>
                        <p class="text-sm text-gray-500">
                          ${4} serving serving
                          <span class="mx-1">•</span>
                          <span class="text-emerald-600">Recipe</span>
                        </p>
                        <p class="text-xs text-gray-400 mt-1">${currentTime}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-4">
                      <div class="text-right">
                        <p class="text-lg font-bold text-emerald-600">${loggedproduct[i].nutrients.calories}g C</p>
                        <p class="text-xs text-gray-500">kcal</p>
                      </div>
                      <div class=" md:flex gap-2 text-xs text-gray-500">
                        <span class="px-2 py-1 bg-blue-50 rounded">${loggedproduct[i].nutrients.protein}g P</span>
                        <span class="px-2 py-1 bg-amber-50 rounded">${loggedproduct[i].nutrients.carbs}g C</span>
                        <span class="px-2 py-1 bg-purple-50 rounded"
                          >${loggedproduct[i].nutrients.fat}g F</span
                        >
                      </div>
                      <button
                        class="remove-logged-product text-gray-400 hover:text-red-500 transition-all p-2"
                         data-product-index="${i}"
                        fdprocessedid="dn2a28"
                      >
                        <i data-fa-i2svg=""
                          ><svg
                            class="svg-inline--fa fa-trash-can"
                            data-prefix="fas"
                            data-icon="trash-can"
                            role="img"
                            viewBox="0 0 448 512"
                            aria-hidden="true"
                            data-fa-i2svg=""
                          >
                            <path
                              fill="currentColor"
                              d="M136.7 5.9C141.1-7.2 153.3-16 167.1-16l113.9 0c13.8 0 26 8.8 30.4 21.9L320 32 416 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l96 0 8.7-26.1zM32 144l384 0 0 304c0 35.3-28.7 64-64 64L96 512c-35.3 0-64-28.7-64-64l0-304zm88 64c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24z"
                            ></path></svg
                        ></i>
                      </button>
                    </div>
                  </div>
                </div>
    `;
  }

  loggedItemsList.innerHTML += box;
  removeLoggedProducts();
  removeLoggedMeals();
  numberOfLoggedMeals.innerHTML += loggedproduct.length;

  updateNutritionProgress();
  console.log(loggedMeals);
}

const API_KEY = "2njHbCpxJcMcK1tXPsMdIFqnGcwzneCaluUWcdu9";

async function analyzeNutrition() {
  let ingredients = selectedRecipe.ingredients.map(function (item) {
    return `${item.measure} ${item.ingredient}`;
  });
  let response = await fetch(
    "https://nutriplan-api.vercel.app/api/nutrition/analyze",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
      },

      body: JSON.stringify({
        recipeName: selectedRecipe.name,
        ingredients: ingredients,
      }),
    },
  );

  let data = await response.json();

  nutritionData = data;

  return data;
}

function removeLoggedMeals() {
  let removeButtons = document.querySelectorAll(".remove-foodlog-item");

  for (let i = 0; i < removeButtons.length; i++) {
    removeButtons[i].addEventListener("click", function () {
      let index = this.getAttribute("data-index");

      loggedMeals.splice(index, 1);

      localStorage.setItem("loggedMeals", JSON.stringify(loggedMeals));

      displayLoggedMeals();
      updateNutritionProgress();
    });
  }
}

function removeAllLoggedMeals() {
  Swal.fire({
    title: "Delete all logged meals?",
    text: "You won't be able to undo this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete all",
    cancelButtonText: "Cancel",
  }).then((result) => {
    if (result.isConfirmed) {
      loggedMeals = [];

      localStorage.setItem("loggedMeals", JSON.stringify(loggedMeals));

      displayLoggedMeals();
      updateNutritionProgress();

      Swal.fire({
        title: "Deleted!",
        text: "All logged meals have been deleted.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
}
let deleteAllBtn = document.getElementById("clear-foodlog");

deleteAllBtn.addEventListener("click", function () {
  removeAllLoggedMeals();
});
function updateNutritionProgress() {
  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;

  for (let i = 0; i < loggedMeals.length; i++) {
    totalCalories += loggedMeals[i].nutrition.perServing.calories;
    totalProtein += loggedMeals[i].nutrition.perServing.protein;
    totalCarbs += loggedMeals[i].nutrition.perServing.carbs;
    totalFat += loggedMeals[i].nutrition.perServing.fat;
  }

  for (let i = 0; i < loggedproduct.length; i++) {
    totalCalories += loggedproduct[i].nutrients.calories;
    totalProtein += loggedproduct[i].nutrients.protein;
    totalCarbs += loggedproduct[i].nutrients.carbs;
    totalFat += loggedproduct[i].nutrients.fat;
  }

  let calorieGoal = 2000;
  let proteinGoal = 150;
  let carbsGoal = 250;
  let fatGoal = 65;

  let caloriesPercent = Math.min((totalCalories / calorieGoal) * 100, 100);

  let proteinPercent = Math.min((totalProtein / proteinGoal) * 100, 100);

  let carbsPercent = Math.min((totalCarbs / carbsGoal) * 100, 100);

  let fatPercent = Math.min((totalFat / fatGoal) * 100, 100);

  document.getElementById("totalCalOfMeals").innerHTML = totalCalories;
  let percOfBarForLoggedData = document.getElementById(
    "percOfBarForLoggedData",
  );
  percOfBarForLoggedData.style.width = `${caloriesPercent}%`;

  document.getElementById("totalProtein").innerHTML = totalProtein;
  let proteinPercentpar = document.getElementById("proteinPercent");
  proteinPercentpar.style.width = `${proteinPercent}%`;

  document.getElementById("totalCarbs").innerHTML = totalCarbs;
  let carbsPercentpar = document.getElementById("carbsPercent");
  carbsPercentpar.style.width = `${carbsPercent}%`;

  document.getElementById("totalFat").innerHTML = totalFat;
  let fatPercentbar = document.getElementById("fatPercent");
  fatPercentbar.style.width = `${fatPercent}%`;

  function changeProgressColor(bar, percent) {
    if (percent > 80) {
      bar.style.backgroundColor = "red";
    } else if (percent > 50) {
      bar.style.backgroundColor = "yellow";
    } else {
      bar.style.backgroundColor = "green";
    }
  }
  changeProgressColor(percOfBarForLoggedData, caloriesPercent);
  changeProgressColor(proteinPercentpar, proteinPercent);
  changeProgressColor(carbsPercentpar, carbsPercent);
  changeProgressColor(fatPercentbar, fatPercent);
}
document.getElementById("quick-log-btn").addEventListener("click", function () {
  //
  allRecipes.click();
});

// ===========================
async function getProductByCategory(categoryName) {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/products/category/${categoryName}`,
  );
  let data = await response.json();
  allProducts = data.results;
  console.log(allProducts);
  displayProducts(allProducts);
}
function displayProducts(x) {
  let box = ``;
  for (let i = 0; i < x.length; i++) {
    box += `
    <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-index="${i}" data-barcode="${x[i].barcode}"> 
                <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
                  <img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" src="${x[i].image}" alt="${x[i].name}" loading="lazy">

                  <!-- Nutri-Score Badge -->
                  <div class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase">
                    Nutri-Score ${x[i].nutritionGrade.toUpperCase()}
                  </div>

                  <!-- NOVA Badge -->
                  <div class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA 2">
                    ${x[i].novaGroup}
                  </div>
                </div>

                <div class="p-4">
                  <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">
                    ${x[i].brand}
                  </p>
                  <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                    ${x[i].name}
                  </h3>

                  <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
                    <span><i class="mr-1" data-fa-i2svg=""><svg class="svg-inline--fa fa-weight-scale" data-prefix="fas" data-icon="weight-scale" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M116.6 192c-3-10.1-4.6-20.9-4.6-32 0-61.9 50.1-112 112-112S336 98.1 336 160c0 11.1-1.6 21.9-4.6 32l-71 0 24.6-44.3c6.4-11.6 2.3-26.2-9.3-32.6s-26.2-2.3-32.6 9.3l-37.6 67.7-88.8 0zM128 32L64 32C28.7 32 0 60.7 0 96L0 416c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-320c0-35.3-28.7-64-64-64l-64 0C293.3 11.9 260 0 224 0s-69.3 11.9-96 32z"></path></svg></i>250g</span>
                    <span><i class="mr-1" data-fa-i2svg=""><svg class="svg-inline--fa fa-fire" data-prefix="fas" data-icon="fire" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M160.5-26.4c9.3-7.8 23-7.5 31.9 .9 12.3 11.6 23.3 24.4 33.9 37.4 13.5 16.5 29.7 38.3 45.3 64.2 5.2-6.8 10-12.8 14.2-17.9 1.1-1.3 2.2-2.7 3.3-4.1 7.9-9.8 17.7-22.1 30.8-22.1 13.4 0 22.8 11.9 30.8 22.1 1.3 1.7 2.6 3.3 3.9 4.8 10.3 12.4 24 30.3 37.7 52.4 27.2 43.9 55.6 106.4 55.6 176.6 0 123.7-100.3 224-224 224S0 411.7 0 288c0-91.1 41.1-170 80.5-225 19.9-27.7 39.7-49.9 54.6-65.1 8.2-8.4 16.5-16.7 25.5-24.2zM225.7 416c25.3 0 47.7-7 68.8-21 42.1-29.4 53.4-88.2 28.1-134.4-4.5-9-16-9.6-22.5-2l-25.2 29.3c-6.6 7.6-18.5 7.4-24.7-.5-17.3-22.1-49.1-62.4-65.3-83-5.4-6.9-15.2-8-21.5-1.9-18.3 17.8-51.5 56.8-51.5 104.3 0 68.6 50.6 109.2 113.7 109.2z"></path></svg></i>${x[i].nutrients.calories} kcal/100g</span>
                  </div>

                  <!-- Mini Nutrition -->
                  <div class="grid grid-cols-4 gap-1 text-center">
                    <div class="bg-emerald-50 rounded p-1.5">
                      <p class="text-xs font-bold text-emerald-700">${x[i].nutrients.protein}g</p>
                      <p class="text-[10px] text-gray-500">Protein</p>
                    </div>
                    <div class="bg-blue-50 rounded p-1.5">
                      <p class="text-xs font-bold text-blue-700">${x[i].nutrients.carbs}g</p>
                      <p class="text-[10px] text-gray-500">Carbs</p>
                    </div>
                    <div class="bg-purple-50 rounded p-1.5">
                      <p class="text-xs font-bold text-purple-700">${x[i].nutrients.fat}g</p>
                      <p class="text-[10px] text-gray-500">Fat</p>
                    </div>
                    <div class="bg-orange-50 rounded p-1.5">
                      <p class="text-xs font-bold text-orange-700">${x[i].nutrients.sugar}g</p>
                      <p class="text-[10px] text-gray-500">Sugar</p>
                    </div>
                  </div>
                </div>
              </div>
    `;
  }
  productsGrid.innerHTML = box;
  let productCards = document.querySelectorAll(".product-card");

  for (let i = 0; i < productCards.length; i++) {
    productCards[i].addEventListener("click", function () {
      let index = this.getAttribute("data-index");

      let selectedProduct = x[index];

      loggedproduct.push({
        ...selectedProduct,
        type: "product",
      });

      localStorage.setItem("loggedproduct", JSON.stringify(loggedproduct));

      displayLoggedMeals();

      console.log(loggedproduct);
    });
  }
}

getProductByCategory(defultCat);
// function searchProducts(searchValue) {
//   console.log(allProducts);
//   let filteredProducts = allProducts.filter(function (product) {
//     return product.name.toLowerCase().includes(searchValue.toLowerCase());
//   });

//   displayProducts(filteredProducts);
// }
// productSearchInput.addEventListener("input", function () {
//   searchProducts(this.value.trim());
// });

// function searchProductsByBarcode(searchValue) {
//   let filteredProducts = allProducts.filter(function (product) {
//     return String(product.barcode).includes(searchValue);
//   });

//   displayProducts(filteredProducts);
// }

// barcodeSearchInput.addEventListener("input", function () {
//   searchProductsByBarcode(this.value.trim());
// });
function filterByNutriScore() {
  let nutriScoreBtns = document.querySelectorAll(".nutri-score-filter");

  for (let i = 0; i < nutriScoreBtns.length; i++) {
    nutriScoreBtns[i].addEventListener("click", function () {
      let selectedScore = this.textContent.trim().toLowerCase();

      if (selectedScore === "all") {
        displayProducts(allProducts);
        return;
      }

      let filteredProducts = allProducts.filter(function (product) {
        return product.nutritionGrade === selectedScore;
      });

      displayProducts(filteredProducts);
    });
  }
}

filterByNutriScore();
function categoryProductClick() {
  let categoryBtns = document.querySelectorAll(".product-category-btn");

  for (let i = 0; i < categoryBtns.length; i++) {
    categoryBtns[i].addEventListener("click", function () {
      let categoryName = this.textContent.trim().toLowerCase();

      getProductByCategory(categoryName);
    });
  }
}

categoryProductClick();

async function searchProductsByBarcode(barcode) {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/products/barcode/${barcode}`,
  );

  let data = await response.json();

  displayProducts([data.result]);
}

lookupBtn.addEventListener("click", function () {
  let barcode = barcodeSearchInput.value.trim();

  if (barcode !== "") {
    searchProductsByBarcode(barcode);
  } else {
    displayProducts(allProducts);
  }
});
barcodeSearchInput.addEventListener("input", function () {
  if (this.value.trim() === "") {
    displayProducts(allProducts);
  }
});

async function searchProducts(searchValue) {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/products/search?q=${encodeURIComponent(
      searchValue,
    )}&page=1&limit=24`,
  );

  let data = await response.json();

  searchResults = data.results;

  displayProducts(searchResults);
}

productSearchInput.addEventListener("input", function () {
  let searchValue = this.value.trim();

  if (searchValue !== "") {
    searchProducts(searchValue);
  } else {
    displayProducts(allProducts);
  }
});

function removeLoggedProducts() {
  let buttons = document.querySelectorAll(".remove-logged-product");

  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      let index = Number(this.getAttribute("data-index"));

      loggedproduct.splice(index, 1);

      localStorage.setItem("loggedproduct", JSON.stringify(loggedproduct));

      displayLoggedMeals();
      updateNutritionProgress();
    });
  }
}
