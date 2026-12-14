// A shared URL may point to a closed entry or to one of its headings.
function revealUpdate() {
  const target = document.querySelector('.diary :target');
  if (!target) return;
  for (let item = target.closest('details'); item; item = item.parentElement.closest('details')) {
    item.open = true;
  }
  target.scrollIntoView();
}
window.addEventListener('hashchange', revealUpdate);
revealUpdate();
