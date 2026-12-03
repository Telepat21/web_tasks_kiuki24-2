'use strict';

// ---------- Елементи сторінки ----------
const gallery = document.getElementById('gallery');
const btnUp = document.getElementById('btn-up');
const btnDown = document.getElementById('btn-down');
const btnReset = document.getElementById('btn-reset');
const statusText = document.getElementById('status');
const params = document.getElementById('params');
const form = document.getElementById('params-form');
const formError = document.getElementById('form-error');

const inputWidth = document.getElementById('img-width');
const inputHeight = document.getElementById('img-height');
const inputBorder = document.getElementById('img-border');
const inputAlt = document.getElementById('img-alt');

// Пункт списку <li>, який зараз вибрано (null — нічого не вибрано)
let selected = null;

// ---------- Допоміжні функції ----------
function getImage(item) {
  return item.querySelector('img');
}

function getCaption(item) {
  return item.querySelector('figcaption');
}

function getBorderWidth(img) {
  // getComputedStyle повертає підсумковий стиль, навіть якщо він заданий у CSS-файлі
  return parseInt(getComputedStyle(img).borderTopWidth, 10);
}

// Запам'ятовуємо початкові параметри кожного фото в data-атрибутах,
// щоб кнопка «Скинути параметри» могла їх відновити
function saveOriginalParams() {
  for (const item of gallery.children) {
    const img = getImage(item);
    img.dataset.width = img.width;
    img.dataset.height = img.height;
    img.dataset.border = getBorderWidth(img);
    img.dataset.alt = img.alt;
  }
}

// ---------- Вибір зображення ----------
function selectItem(item) {
  if (selected) {
    selected.classList.remove('selected');
    selected.removeAttribute('aria-current');
  }

  selected = item;
  selected.classList.add('selected');
  selected.setAttribute('aria-current', 'true');

  fillForm();
  updateControls();
}

// Переносимо параметри вибраного фото у поля форми
function fillForm() {
  const img = getImage(selected);
  inputWidth.value = img.width;
  inputHeight.value = img.height;
  inputBorder.value = getBorderWidth(img);
  inputAlt.value = img.alt;
  formError.textContent = '';
}

// Вмикаємо/вимикаємо кнопки та оновлюємо підказку
function updateControls() {
  if (!selected) {
    btnUp.disabled = true;
    btnDown.disabled = true;
    params.disabled = true;
    statusText.textContent = 'Зображення не вибрано';
    return;
  }

  const items = Array.from(gallery.children);
  const position = items.indexOf(selected) + 1;

  btnUp.disabled = selected.previousElementSibling === null;
  btnDown.disabled = selected.nextElementSibling === null;
  params.disabled = false;
  statusText.textContent = `Вибрано: «${getImage(selected).alt}», позиція ${position} з ${items.length}`;
}

// ---------- Переміщення ----------
function moveUp() {
  const previous = selected.previousElementSibling;
  if (!previous) return;

  // insertBefore переносить уже наявний вузол, а не копіює його
  gallery.insertBefore(selected, previous);
  afterMove();
}

function moveDown() {
  const next = selected.nextElementSibling;
  if (!next) return;

  gallery.insertBefore(next, selected);
  afterMove();
}

function afterMove() {
  updateControls();
  selected.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ---------- Зміна параметрів ----------

// Текст помилки за об'єктом validity поля
function getErrorMessage(input) {
  const label = document.querySelector(`label[for="${input.id}"]`).textContent;

  if (input.validity.valueMissing) return `«${label}»: поле не може бути порожнім.`;
  if (input.validity.badInput) return `«${label}»: введіть число.`;
  if (input.validity.rangeUnderflow) return `«${label}»: мінімальне значення ${input.min}.`;
  if (input.validity.rangeOverflow) return `«${label}»: максимальне значення ${input.max}.`;
  return input.validationMessage;
}

function applyParam(input) {
  // validity.valid перевіряє min, max, required, тип поля
  if (!input.validity.valid) {
    formError.textContent = getErrorMessage(input);
    return;
  }
  if (input === inputAlt && input.value.trim() === '') {
    formError.textContent = 'Альтернативний текст не може складатися лише з пробілів.';
    return;
  }
  formError.textContent = '';

  const img = getImage(selected);

  switch (input) {
    case inputWidth:
      img.width = Number(input.value);
      break;
    case inputHeight:
      img.height = Number(input.value);
      break;
    case inputBorder:
      img.style.borderWidth = input.value + 'px';
      break;
    case inputAlt:
      img.alt = input.value.trim();
      getCaption(selected).textContent = img.alt;
      updateControls();
      break;
  }
}

function resetParams() {
  const img = getImage(selected);
  img.width = Number(img.dataset.width);
  img.height = Number(img.dataset.height);
  img.style.borderWidth = img.dataset.border + 'px';
  img.alt = img.dataset.alt;
  getCaption(selected).textContent = img.alt;

  fillForm();
  updateControls();
}

// ---------- Обробники подій ----------

// Делегування: один обробник на весь список замість окремого на кожне фото
gallery.addEventListener('click', (event) => {
  const item = event.target.closest('li');
  if (item) selectItem(item);
});

// Вибір з клавіатури: Tab до фото, потім Enter або пробіл
gallery.addEventListener('keydown', (event) => {
  const item = event.target.closest('li');
  if (!item) return;

  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    selectItem(item);
  }
});

btnUp.addEventListener('click', moveUp);
btnDown.addEventListener('click', moveDown);
btnReset.addEventListener('click', resetParams);

// Подія input спрацьовує на кожну зміну поля, тому фото змінюється одразу
form.addEventListener('input', (event) => {
  if (selected) applyParam(event.target);
});

// Enter у полі не повинен перезавантажувати сторінку
form.addEventListener('submit', (event) => event.preventDefault());

saveOriginalParams();
updateControls();
