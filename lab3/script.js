'use strict';

// Елементи сторінки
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

let selected = null;

// Допоміжні функції 
function getImage(item) {
  return item.querySelector('img');
}

function getCaption(item) {
  return item.querySelector('figcaption');
}

function getBorderWidth(img) {
  return parseInt(getComputedStyle(img).borderTopWidth, 10);
}

function saveOriginalParams() {
  for (const item of gallery.children) {
    const img = getImage(item);
    img.dataset.width = img.width;
    img.dataset.height = img.height;
    img.dataset.border = getBorderWidth(img);
    img.dataset.alt = img.alt;
  }
}

// Вибір зображення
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

function fillForm() {
  const img = getImage(selected);
  inputWidth.value = img.width;
  inputHeight.value = img.height;
  inputBorder.value = getBorderWidth(img);
  inputAlt.value = img.alt;
  formError.textContent = '';
}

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

// Переміщення
function moveUp() {
  const previous = selected.previousElementSibling;
  if (!previous) return;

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

// Валідація
function getErrorMessage(input) {
  const label = document.querySelector(`label[for="${input.id}"]`).textContent;

  if (input.validity.valueMissing) return `«${label}»: поле не може бути порожнім.`;
  if (input.validity.badInput) return `«${label}»: введіть число.`;
  if (input.validity.rangeUnderflow) return `«${label}»: мінімальне значення ${input.min}.`;
  if (input.validity.rangeOverflow) return `«${label}»: максимальне значення ${input.max}.`;
  return input.validationMessage;
}

function applyParam(input) {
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

// Обробка подій
gallery.addEventListener('click', (event) => {
  const item = event.target.closest('li');
  if (item) selectItem(item);
});

// Вибір з клавіатури
gallery.addEventListener('keydown', (event) => {
  const item = event.target.closest('li');
  if (!item) return;

  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    selectItem(item);
  }
});

// Drag and Drop
let dragged = null;

gallery.addEventListener('dragstart', (event) => {
  dragged = event.target.closest('li');
  if (!dragged) return;

  selectItem(dragged);
  dragged.classList.add('dragging');
  event.dataTransfer.effectAllowed = 'move';
  // Firefox починає перетягування, лише якщо в dataTransfer є дані
  event.dataTransfer.setData('text/plain', getImage(dragged).alt);
});

gallery.addEventListener('dragover', (event) => {
  if (!dragged) return;

  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';

  const target = event.target.closest('li');
  if (!target || target === dragged) return;

  const rect = target.getBoundingClientRect();
  const isUpperHalf = event.clientY < rect.top + rect.height / 2;
  gallery.insertBefore(dragged, isUpperHalf ? target : target.nextElementSibling);
  updateControls();
});

gallery.addEventListener('drop', (event) => event.preventDefault());

gallery.addEventListener('dragend', () => {
  if (!dragged) return;
  dragged.classList.remove('dragging');
  dragged = null;
  updateControls();
});

btnUp.addEventListener('click', moveUp);
btnDown.addEventListener('click', moveDown);
btnReset.addEventListener('click', resetParams);

form.addEventListener('input', (event) => {
  if (selected) applyParam(event.target);
});

form.addEventListener('submit', (event) => event.preventDefault());

saveOriginalParams();
updateControls();
