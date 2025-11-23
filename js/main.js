let isNavOpen = false;
let validationChecks = { name:false, email:false, phone:false, age:false, password:false, repassword:false };

$(document).on('click', '#navToggle', function (){
  console.log("navToggle clicked");
  if (isNavOpen) closeSideNav();
  else openSideNav();
});

function openSideNav(){
  $("#sideNavMenu").addClass("open");
  $("#menuIcon").removeClass("fa-bars").addClass("fa-times");

  $("#sideNavMenu ul li").each(function(i){
    $(this).css({
      "transition-delay": `${i * 0.1}s`,
      opacity: "1",
      top: "0"
    });
  });

  isNavOpen = true;
}

function closeSideNav(){
  $("#sideNavMenu").removeClass("open");
  $("#menuIcon").removeClass("fa-times").addClass("fa-bars");

  $("#sideNavMenu ul li").each(function(i){
    $(this).css({
      "transition-delay": `${(4 - i) * 0.1}s`,
      opacity: "0",
      top: "30px"
    });
  });

  isNavOpen = false;
}

$(document).on("click", "#sideLinks li", function () {
  const section = $(this).data("section");
  $("#displaySection").html("");

  if (section === "search") displaySearchInputs();
  else if (section === "categories") getCategories();
  else if (section === "area") getAreas();
  else if (section === "ingredients") getIngredients();
  else if (section === "contact") displayContactForm();
});

$(document).ready(function () {
  getMealsBySearch("");
  setupFormValidation();
});

async function fetchJson(url){
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Network error");
    return await res.json();
  } catch (err){
    console.error("Fetch error:", err);
    return null;
  }
}

// SEARCH
async function getMealsBySearch(name){
  $("#displaySection").html(`<div class='text-center mt-10'><i class="fas fa-spinner fa-spin fa-3x"></i></div>`);

  const data = await fetchJson(
    `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(name)}`
  );

  displayMeals(data?.meals || []);
}

async function getMealsByFirstLetter(letter){
  if (!letter) return getMealsBySearch("");

  $("#displaySection").html(`<div class='text-center mt-10'><i class="fas fa-spinner fa-spin fa-3x"></i></div>`);

  const data = await fetchJson(
    `https://www.themealdb.com/api/json/v1/1/search.php?f=${encodeURIComponent(letter)}`
  );

  displayMeals(data?.meals || []);
}

function displaySearchInputs(){
  $("#displaySection").html(`
    <div class='grid grid-cols-1 md:grid-cols-2 gap-4'>
      <input id='searchByName' placeholder='Search by name' class='p-3 bg-gray-800 rounded'>
      <input id='searchByLetter' maxlength='1' placeholder='Search by first letter' class='p-3 bg-gray-800 rounded'>
    </div>
  `);

  $("#searchByName").on("input", function () {
    getMealsBySearch($(this).val());
  });

  $("#searchByLetter").on("input", function () {
    getMealsByFirstLetter($(this).val());
  });
}

function displayMeals(meals){
  if (meals.length === 0){
    $("#displaySection").html(`<p class='text-center text-red-500 text-2xl mt-10'>No meals found</p>`);
    return;
  }

  let html = `<div class='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>`;

  meals.slice(0,20).forEach(m=>{
    html += `
      <div class='meal-card bg-gray-800 p-2 rounded cursor-pointer' data-meal-id='${m.idMeal}'>
        <img src='${m.strMealThumb}' class='w-full h-56 object-cover rounded' />
        <div class='meal-layer'>${m.strMeal}</div>
      </div>
    `;
  });

  html += "</div>";
  $("#displaySection").html(html);
}

// CLICK MEAL CARD (delegated)
$(document).on("click", ".meal-card", function (){
  const id = $(this).data("meal-id");
  if (id) getMealDetails(id);
});

// CATEGORIES
async function getCategories(){
  $("#displaySection").html(`<div class='text-center mt-10'><i class="fas fa-spinner fa-spin fa-3x"></i></div>`);

  const data = await fetchJson("https://www.themealdb.com/api/json/v1/1/categories.php");

  let html = `<div class='grid grid-cols-2 md:grid-cols-4 gap-4'>`;

  data.categories.forEach(cat=>{
    html += `
    <div class='category-card bg-gray-800 p-3 rounded cursor-pointer' data-category-name='${cat.strCategory}'>
      <img src='${cat.strCategoryThumb}' class='w-full h-40 object-cover rounded' />
      <div class='meal-layer p-3'>${cat.strCategory}</div>
    </div>`;
  });

  html += "</div>";

  $("#displaySection").html(html);
}

$(document).on("click", ".category-card", function (){
  getFilteredMeals("c", $(this).data("category-name"));
});

// AREAS
async function getAreas(){
  $("#displaySection").html(`<div class='text-center mt-10'><i class="fas fa-spinner fa-spin fa-3x"></i></div>`);

  const data = await fetchJson("https://www.themealdb.com/api/json/v1/1/list.php?a=list");

  let html = `<div class='grid grid-cols-2 md:grid-cols-4 gap-4'>`;

  data.meals.forEach(a=>{
    html += `
    <div class='area-card p-4 bg-gray-800 rounded cursor-pointer' data-area-name='${a.strArea}'>
      <i class='fas fa-home text-4xl text-gray-400 mb-2'></i>
      <h3>${a.strArea}</h3>
    </div>`;
  });

  html += "</div>";
  $("#displaySection").html(html);
}

$(document).on("click", ".area-card", function (){
  getFilteredMeals("a", $(this).data("area-name"));
});

// INGREDIENTS
async function getIngredients(){
  $("#displaySection").html(`<div class='text-center mt-10'><i class="fas fa-spinner fa-spin fa-3x"></i></div>`);

  const data = await fetchJson("https://www.themealdb.com/api/json/v1/1/list.php?i=list");

  let html = `<div class='grid grid-cols-2 md:grid-cols-4 gap-4'>`;

  data.meals.slice(0,20).forEach(i=>{
    html += `
    <div class='ingredient-card p-4 bg-gray-800 rounded cursor-pointer' data-ingredient-name='${i.strIngredient}'>
      <i class='fas fa-utensils text-4xl text-gray-400 mb-2'></i>
      <h3>${i.strIngredient}</h3>
      <p class='text-gray-400 text-sm mt-2'>${(i.strDescription||"").substring(0,80)}...</p>
    </div>`;
  });

  html += "</div>";

  $("#displaySection").html(html);
}

$(document).on("click", ".ingredient-card", function (){
  getFilteredMeals("i", $(this).data("ingredient-name"));
});

// FILTERED MEALS
async function getFilteredMeals(type, val){
  $("#displaySection").html(`<div class='text-center mt-10'><i class="fas fa-spinner fa-spin fa-3x"></i></div>`);

  const key = type === "c" ? "c" : type === "a" ? "a" : "i";

  const data = await fetchJson(
    `https://www.themealdb.com/api/json/v1/1/filter.php?${key}=${encodeURIComponent(val)}`
  );

  displayMeals(data?.meals || []);
}

// MEAL DETAILS
async function getMealDetails(id){
  $("#displaySection").html(`<div class='text-center mt-10'><i class="fas fa-spinner fa-spin fa-3x"></i></div>`);

  const data = await fetchJson(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(id)}`
  );

  const meal = data?.meals[0];

  let ingList = "";
  for (let i = 1; i <= 20; i++){
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ing && ing.trim() !== ""){
      ingList += `<li class='inline-block bg-sky-100 text-sky-900 rounded px-3 py-1 m-1'>${measure} ${ing}</li>`;
    }
  }

  const tags = meal.strTags
    ? meal.strTags.split(",").map(t=>`<li class='inline-block bg-red-600 text-white rounded px-3 py-1 m-1'>${t}</li>`).join("")
    : "";

  $("#displaySection").html(`
    <div class='grid grid-cols-1 md:grid-cols-3 gap-6'>
      <div class='text-center'>
        <img src='${meal.strMealThumb}' class='w-full rounded' />
        <h2 class='text-2xl mt-3'>${meal.strMeal}</h2>
      </div>

      <div class='md:col-span-2'>
        <h2 class='text-xl font-bold'>Instructions</h2>
        <p class='mt-2'>${meal.strInstructions}</p>

        <p class='mt-3'><strong>Area:</strong> ${meal.strArea}</p>
        <p><strong>Category:</strong> ${meal.strCategory}</p>

        <h3 class='mt-4 font-bold'>Ingredients:</h3>
        <ul class='flex flex-wrap mt-2'>${ingList}</ul>

        <h3 class='mt-4 font-bold'>Tags:</h3>
        <ul class='flex flex-wrap mt-2'>${tags || "N/A"}</ul>

        <div class='mt-4'>
          <a href='${meal.strSource}' class='px-4 py-2 bg-green-600 text-white rounded' target='_blank'>Source</a>
          <a href='${meal.strYoutube}' class='px-4 py-2 bg-red-600 text-white rounded' target='_blank'>Youtube</a>
        </div>
      </div>
    </div>
  `);
}

// CONTACT FORM
function displayContactForm(){
  $("#displaySection").html(`
    <div class='max-w-3xl mx-auto'>
      <h2 class='text-center text-2xl mb-6 font-bold'>Sign Up</h2>

      <form id='contactForm' class='grid grid-cols-1 md:grid-cols-2 gap-4'>
        <input id='nameInput' placeholder='Enter your name' class='p-3 bg-gray-800 rounded'>
        <input id='emailInput' placeholder='Enter your email' class='p-3 bg-gray-800 rounded'>
        <input id='phoneInput' placeholder='Enter your phone' class='p-3 bg-gray-800 rounded'>
        <input id='ageInput' type='number' placeholder='Enter your age' class='p-3 bg-gray-800 rounded'>
        <input id='passwordInput' type='password' placeholder='Enter password' class='p-3 bg-gray-800 rounded'>
        <input id='repasswordInput' type='password' placeholder='Repeat password' class='p-3 bg-gray-800 rounded'>

        <button id='submitBtn' class='md:col-span-2 bg-red-600 py-2 mt-4 text-white rounded' disabled>
          Submit
        </button>
      </form>
    </div>
  `);

  setupFormValidation();
}

//  VALIDATION
function setupFormValidation(){

  $(document).on("input", "#nameInput", function (){
    validationChecks.name = /^[A-Za-z ]+$/.test($(this).val().trim());
    toggleSubmit();
  });

  $(document).on("input", "#emailInput", function (){
    validationChecks.email = /^\w+@\w+\.\w+$/.test($(this).val().trim());
    toggleSubmit();
  });

  $(document).on("input", "#phoneInput", function (){
    validationChecks.phone = /^\+?\d{10,14}$/.test($(this).val().trim());
    toggleSubmit();
  });

  $(document).on("input", "#ageInput", function (){
    let age = parseInt($(this).val());
    validationChecks.age = age >= 18 && age <= 99;
    toggleSubmit();
  });

  $(document).on("input", "#passwordInput", function (){
    const pass = $(this).val();
    validationChecks.password = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,16}$/.test(pass);
    validationChecks.repassword = pass === $("#repasswordInput").val();
    toggleSubmit();
  });

  $(document).on("input", "#repasswordInput", function (){
    const pass = $("#passwordInput").val();
    validationChecks.repassword = $(this).val() === pass;
    toggleSubmit();
  });

  $(document).on("submit", "#contactForm", function (e){
    e.preventDefault();

    if(Object.values(validationChecks).every(v=>v)){
      alert("Form submitted successfully!");
    } else {
      alert("Fix errors first");
    }
  });
}

function toggleSubmit(){
  $("#submitBtn").prop("disabled", !Object.values(validationChecks).every(v=>v));
}
