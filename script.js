const shoppingList = document.querySelector(".shopping-list");
const shoppingForm = document.querySelector(".shopping-form");
const filterButtons = document.querySelectorAll(".filter-buttons button");
const clearButton = document.querySelector(".clear");

// Sayfa yüklendiğinde çalışan fonksiyon
document.addEventListener("DOMContentLoaded", function () {
  loadItems();
  updateState();
  shoppingForm.addEventListener("submit", handleFormSubmit);

  for (let button of filterButtons) {
    button.addEventListener("click", handleFilterSelection);
  }

  clearButton.addEventListener("click", clear);
});

// Alışveriş listesini temizleme
function clear() {
  shoppingList.innerHTML = "";
  localStorage.clear("shoppingItems");
  updateState();
}

// Uyarı mesajını gösterme/gizleme
function updateState() {
  const isEmpty = shoppingList.querySelectorAll("li").length === 0;
  const alert = document.querySelector(".alert");
  const filterBtns = document.querySelector(".filter-buttons");

  alert.classList.toggle("d-none", !isEmpty);
  clearButton.classList.toggle("d-none", isEmpty);
  filterBtns.classList.toggle("d-none", isEmpty);
}

// Alışveriş listesini tarayıcıda saklama fonksiyonu
function saveToLocalStorage() {
  const listItems = shoppingList.querySelectorAll("li");
  const liste = [];

  for (let li of listItems) {
    const id = li.getAttribute("item-id");
    const name = li.querySelector(".item-name").textContent;
    const completed = li.hasAttribute("item-completed");

    liste.push({ id, name, completed });
  }
  localStorage.setItem("shoppingItems", JSON.stringify(liste));
}

// Alışveriş listesini yükleme
function loadItems() {
  const items = JSON.parse(localStorage.getItem("shoppingItems")) || [];
  shoppingList.innerHTML = "";
  for (let item of items) {
    const li = createListItem(item);
    shoppingList.appendChild(li);
  }
}

// Ürün alındı durumunu değiştirme
function toggleCompleted(event) {
  const li = event.target.parentElement;
  li.toggleAttribute("item-completed", event.target.checked);
  console.log(event.target.parentElement);

  updateFilterItems();
  saveToLocalStorage();
}

// Liste öğesi oluşturma
function createListItem(item) {
  const input = document.createElement("input");
  input.type = "checkbox";
  input.classList.add("form-check-input");
  input.checked = item.completed;
  input.addEventListener("change", toggleCompleted);

  const div = document.createElement("div");
  div.textContent = item.name;
  div.classList.add("item-name");
  div.addEventListener("click", openEditMode);
  div.addEventListener("blur", closeEditMode);
  div.addEventListener("keydown", cancelEnter);

  const deleteIcon = document.createElement("i");
  deleteIcon.className = "fa-solid fa-x text-danger delete-icon";
  deleteIcon.addEventListener("click", removeItem);

  const li = document.createElement("li");
  li.setAttribute("item-id", item.id);
  li.className = "border rounded-pill p-2 mb-1";
  li.toggleAttribute("item-completed", item.completed);

  li.appendChild(input);
  li.appendChild(div);
  li.appendChild(deleteIcon);

  return li;
}

// Ürün silme
function removeItem(event) {
  const li = event.target.parentElement;
  shoppingList.removeChild(li);
  saveToLocalStorage();
  updateState();
}

// Yeni ürün ekleme
function addItem(input) {
  const id = generateId();
  console.log(`Yeni ürün eklendi: ${input.value} (ID: ${id})`);

  const newItem = createListItem({
    id: id,
    name: input.value,
    completed: false,
  });

  shoppingList.appendChild(newItem);
  input.value = "";

  updateFilterItems();
  saveToLocalStorage();
  updateState();
}

// ID olarak milisaniye cinsinden zaman damgası kullanma
function generateId() {
  return Date.now().toString();
}

// Form gönderim olayını işleme
function handleFormSubmit(event) {
  event.preventDefault();
  const input = document.getElementById("item_name");

  if (input.value.trim().length === 0) {
    alert("Listeye eklemek için bir ürün adı girin.");
    return;
  }

  addItem(input);
}

// Ürün düzenleme modunu açma
function openEditMode(event) {
  const li = event.target.parentElement;

  if (li.hasAttribute("item-completed") == false) {
    event.target.contentEditable = true;
  }
}

// Ürün düzenleme modunu kapatma
function closeEditMode(event) {
  event.target.contentEditable = false;
  saveToLocalStorage();
}

// Enter tuşuna basıldığında bir alt satıra geçmeyi engelleme ve düzenlemeyi kapatma
function cancelEnter(event) {
  if (event.key == "Enter") {
    event.preventDefault();
    closeEditMode(event);
  }
}

// Filtreleme butonuna tıklama olayını işleme
function handleFilterSelection(event) {
  const filterBtn = event.target;

  for (let button of filterButtons) {
    button.classList.add("btn-secondary");
    button.classList.remove("btn-primary");
  }

  filterBtn.classList.add("btn-primary");
  filterBtn.classList.remove("btn-secondary");

  filterItems(filterBtn.getAttribute("item-filter"));
}

// Ürünleri filtreleme fonksiyonu
function filterItems(filterType) {
  const li_items = shoppingList.querySelectorAll("li");

  for (li of li_items) {
    li.classList.remove("d-flex");
    li.classList.remove("d-none");

    const isCompleted = li.hasAttribute("item-completed");

    if (filterType == "completed") {
      li.classList.toggle(isCompleted ? "d-flex" : "d-none");
    } else if (filterType == "incomplete") {
      li.classList.toggle(isCompleted ? "d-none" : "d-flex");
    } else {
      li.classList.toggle("d-flex");
    }
  }
}

// Mevcut filtreye göre listeyi güncelleme
function updateFilterItems() {
  const activeFilter = document.querySelector(".btn-primary[item-filter]");
  filterItems(activeFilter.getAttribute("item-filter"));
}
