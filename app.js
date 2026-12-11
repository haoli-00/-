'use strict';

// Read the address from the rendered details so copy and display stay in sync.
const copyButton = document.querySelector('#copy-address');
const copyStatus = document.querySelector('#copy-status');
if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    const location = [...document.querySelectorAll('.details > div:last-child dd')];
    const address = location.reverse().map((part) => part.textContent.trim()).join(' ');
    try {
      await navigator.clipboard.writeText(address);
      copyStatus.textContent = '宴席地址已复制';
    } catch {
      copyStatus.textContent = '浏览器未允许复制，请长按或选中上方地址手动复制。';
    }
  });
}

// Album images form one sequence; the invitation opens by itself.
const viewer = document.querySelector('#viewer');
const viewerImage = document.querySelector('#viewer-image');
const caption = document.querySelector('#viewer-caption');
const controls = document.querySelector('#viewer-controls');
const albumItems = [...document.querySelectorAll('#album [data-gallery]')];
let opener;
let items = [];
let selected = 0;

function showImage(index) {
  selected = (index + items.length) % items.length;
  const link = items[selected];
  viewerImage.src = link.href;
  viewerImage.alt = link.querySelector('img').alt;
  caption.textContent = items.length > 1 ? `${link.dataset.caption}（${selected + 1}/${items.length}）` : link.dataset.caption;
}

if (typeof viewer.showModal === 'function') {
  document.querySelectorAll('[data-gallery]').forEach((link) => {
    link.addEventListener('click', (event) => {
      // Preserve standard new-tab shortcuts on links.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      items = albumItems.includes(link) ? albumItems : [link];
      controls.hidden = items.length < 2;
      showImage(items.indexOf(link));
      viewer.showModal();
    });
  });
  document.querySelector('#prev').addEventListener('click', () => showImage(selected - 1));
  document.querySelector('#next').addEventListener('click', () => showImage(selected + 1));
  viewer.addEventListener('keydown', (event) => {
    if (items.length < 2) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showImage(selected + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('close', () => {
    viewerImage.removeAttribute('src');
    opener?.focus({ preventScroll: true });
  });
}
