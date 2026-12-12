'use strict';

const form = document.getElementById('comment-form');
const nameInput = document.getElementById('name');
const commentInput = document.getElementById('comment');
const nameError = document.getElementById('name-error');
const commentError = document.getElementById('comment-error');
const status = document.getElementById('form-status');
const list = document.getElementById('comments');
const total = document.getElementById('total');
const emptyState = document.getElementById('empty-state');
let nextNumber = 1;

// Считаем символы после удаления пробелов по краям.
function textLength(value) {
  return Array.from(value.trim()).length;
}

function validate(name, comment) {
  const nameLength = textLength(name);
  const commentLength = textLength(comment);
  return {
    name: nameLength < 2 || nameLength > 30
      ? 'Введите имя длиной от 2 до 30 символов.' : '',
    comment: commentLength < 1 || commentLength > 200
      ? 'Введите комментарий длиной от 1 до 200 символов.' : ''
  };
}

function setError(input, errorElement, message) {
  errorElement.textContent = message;
  errorElement.hidden = !message;
  input.setAttribute('aria-invalid', String(Boolean(message)));
}

function updateCharacterCount(input, counter, limit) {
  const length = textLength(input.value);
  counter.textContent = `${length} / ${limit}`;
  counter.classList.toggle('over-limit', length > limit);
}

function updateCounters() {
  updateCharacterCount(nameInput, document.getElementById('name-count'), 30);
  updateCharacterCount(commentInput, document.getElementById('comment-count'), 200);
}

function showStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle('error', isError);
}

function updateListState() {
  const count = list.childElementCount;
  total.textContent = `Всего: ${count}`;
  emptyState.hidden = count !== 0;
}

// Создаем только одну карточку; пользовательские строки остаются текстом.
function createComment(name, comment, number) {
  const card = document.createElement('li');
  card.className = 'comment-card';

  const header = document.createElement('div');
  header.className = 'comment-header';
  const info = document.createElement('div');

  const author = document.createElement('h3');
  author.className = 'comment-name';
  author.textContent = name;

  const label = document.createElement('div');
  label.className = 'comment-number';
  label.textContent = `Комментарий № ${number}`;
  info.append(author, label);

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete-button';
  deleteButton.textContent = 'Удалить';
  deleteButton.setAttribute('aria-label', `Удалить комментарий № ${number}`);
  header.append(info, deleteButton);

  const body = document.createElement('p');
  body.className = 'comment-text';
  body.textContent = comment;
  card.append(header, body);
  return card;
}

// Отправка формы не перезагружает страницу.
function handleSubmit(event) {
  event.preventDefault();
  const name = nameInput.value.trim();
  const comment = commentInput.value.trim();
  const errors = validate(name, comment); // Точка останова в DevTools

  setError(nameInput, nameError, errors.name);
  setError(commentInput, commentError, errors.comment);

  if (errors.name || errors.comment) {
    showStatus('Исправьте ошибки в форме.', true);
    (errors.name ? nameInput : commentInput).focus();
    return;
  }

  list.prepend(createComment(name, comment, nextNumber));
  nextNumber += 1;
  updateListState();
  form.reset();
  updateCounters();
  showStatus('Комментарий добавлен.');
  nameInput.focus();
}

form.addEventListener('submit', handleSubmit);

nameInput.addEventListener('input', () => {
  updateCounters();
  setError(nameInput, nameError, '');
  showStatus('');
});
commentInput.addEventListener('input', () => {
  updateCounters();
  setError(commentInput, commentError, '');
  showStatus('');
});

// Делегирование событий: один обработчик для всех кнопок удаления.
list.addEventListener('click', (event) => {
  const button = event.target.closest('.delete-button');
  if (!button || !list.contains(button)) return;
  const card = button.closest('.comment-card');
  if (!card) return;
  card.remove();
  updateListState();
  nameInput.focus();
  showStatus('Комментарий удален.');
});

updateCounters();
updateListState();
