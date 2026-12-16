document.querySelectorAll('.external-media[data-frame]').forEach(container => {
  const link = container.querySelector('a');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Load preview';
  container.prepend(button);
  button.addEventListener('click', () => {
    const current = container.querySelector('iframe');
    if (current) {
      current.remove();
      button.textContent = 'Load preview';
      return;
    }
    const frame = document.createElement('iframe');
    frame.title = link.textContent;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    frame.src = container.dataset.frame;
    container.append(frame);
    button.textContent = 'Close preview';
  });
});
