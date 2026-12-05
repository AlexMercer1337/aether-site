const template = document.getElementById('bug-template');
const copyStatus = document.getElementById('copy-bug-status');
document.getElementById('copy-bug-template').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(template.value);
    copyStatus.textContent = 'Шаблон скопирован';
  } catch {
    template.focus();
    template.select();
    copyStatus.textContent = 'Текст выделен. Скопируйте его с помощью Ctrl+C или меню устройства.';
  }
});
