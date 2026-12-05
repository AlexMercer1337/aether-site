// This example keeps only synthetic state in its own form and DOM.
const dayForm = document.getElementById('day-form');
const spaceButtons = [...document.querySelectorAll('[data-day-space]')];
const spaceViews = [...document.querySelectorAll('[data-day-view]')];
const taskCheckboxes = [...dayForm.querySelectorAll('input[name="done"]')];
const focusTitle = document.getElementById('day-focus-title');
const focusStatus = document.getElementById('day-focus-status');
const dayCount = document.getElementById('day-count');
const progress = document.getElementById('day-progress');
const announcement = document.getElementById('day-announcement');
const sharedFocus = document.getElementById('shared-focus-title');
const sharedCount = document.getElementById('shared-day-count');
const lesson = document.getElementById('example-lesson');
const startLesson = document.getElementById('example-start-lesson');
const completeLesson = document.getElementById('example-complete-lesson');
const lessonStatus = document.getElementById('example-lesson-status');
let lessonCompleted = false;

function renderLesson() {
  const completedTopics = 8 + Number(lessonCompleted);
  document.getElementById('example-course-progress').value = completedTopics;
  document.getElementById('example-course-count').textContent = `Пройдено ${completedTopics} из 12 тем`;
  document.getElementById('example-course-percent').textContent = `${Math.round(completedTopics / 12 * 100)}%`;
  document.getElementById('example-next-topic').textContent = lessonCompleted ? 'Жадные алгоритмы' : 'Динамическое программирование';
  completeLesson.setAttribute('aria-disabled', String(lessonCompleted));
  completeLesson.textContent = lessonCompleted ? 'Занятие завершено' : 'Завершить занятие';
  lessonStatus.textContent = lessonCompleted ? 'Задача отмечена выполненной. Прогресс курса — 9 из 12 тем, 75%.' : 'Завершите пример занятия, чтобы увидеть изменение прогресса.';
}

function renderDay() {
  const completed = taskCheckboxes.filter(input => input.checked).length;
  const selected = dayForm.querySelector('input[name="focus"]:checked');
  const task = selected.closest('.day-task');
  focusTitle.textContent = task.querySelector('.day-task-title').textContent;
  focusStatus.textContent = task.querySelector('input[name="done"]').checked ? 'Фокус выполнен' : 'В работе';
  dayCount.textContent = `${completed} из ${taskCheckboxes.length} задач`;
  progress.value = completed;
  progress.textContent = dayCount.textContent;
  sharedFocus.textContent = focusTitle.textContent;
  sharedCount.textContent = `${dayCount.textContent} выполнено`;
  announcement.textContent = `${dayCount.textContent}. Главный фокус — ${focusTitle.textContent}. ${focusStatus.textContent}.`;
}

function selectDaySpace(key) {
  for (const button of spaceButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.daySpace === key));
  }
  for (const view of spaceViews) view.hidden = view.dataset.dayView !== key;
}

for (const button of spaceButtons) {
  button.addEventListener('click', () => {
    selectDaySpace(button.dataset.daySpace);
    announcement.textContent = `Пространство «${button.textContent}». Задачи и главный фокус сохранены.`;
  });
}

startLesson.addEventListener('click', () => {
  dayForm.querySelector('input[name="focus"][value="notes"]').checked = true;
  selectDaySpace('study');
  lesson.hidden = false;
  renderDay();
  const title = document.getElementById('example-lesson-title');
  title.focus({ preventScroll: true });
  title.scrollIntoView({ block: 'center' });
});

completeLesson.addEventListener('click', () => {
  if (lessonCompleted) return;
  lessonCompleted = true;
  dayForm.querySelector('input[name="done"][value="notes"]').checked = true;
  renderDay();
  renderLesson();
  announcement.textContent = lessonStatus.textContent;
});

document.getElementById('example-return-to-day').addEventListener('click', () => {
  selectDaySpace('day');
  startLesson.focus();
});

dayForm.addEventListener('change', renderDay);
dayForm.addEventListener('submit', event => event.preventDefault());
dayForm.addEventListener('reset', () => {
  for (const input of dayForm.querySelectorAll('input')) input.checked = input.defaultChecked;
  selectDaySpace('day');
  lessonCompleted = false;
  lesson.hidden = true;
  renderLesson();
  renderDay();
  announcement.textContent = 'Пример сброшен. ' + announcement.textContent;
});
// Set the example's initial state on load, including after a browser refresh.
dayForm.reset();
document.getElementById('day-example').dataset.enhanced = '';
