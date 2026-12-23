// Leave the existing video player in place when the final recordings are ready.
window.setupDemoGallery = function (dialog, getLanguage) {
  const slides = [
    ['02_Connect', '接入配置', 'Setup', '复制安装说明并发送给 Agent，创建并安全配置 API Key。', 'Send the installation instructions to your Agent and configure the API key securely.'],
    ['03_Extract', '批量提取', 'Extract', '指定 PDF 文件夹，批量提取 5 篇专利中的化合物结构和生物活性数据。', 'Select a PDF folder to extract structures and biological activity data from five patents.'],
    ['04_Search', '结构检索', 'Structure Search', '上传结构图，在提取结果中查找匹配的化合物和活性数据。', 'Upload a structure image to find matching compounds and activity data in the extracted results.']
  ];
  dialog.classList.add('ps-gallery');
  dialog.querySelector('.ps-video-stage').outerHTML = `
    <div class="ps-gallery-view"><img draggable="false" width="1440" height="1080" alt=""></div>
    <div class="ps-gallery-nav">
      <button type="button" data-move="-1">‹</button>
      ${slides.map((_, i) => `<button type="button" data-step="${i}"></button>`).join('')}
      <button type="button" data-move="1">›</button>
    </div>
    <span class="ps-gallery-status" aria-live="polite"></span>`;
  const view = dialog.querySelector('.ps-gallery-view');
  const image = view.querySelector('img');
  const steps = dialog.querySelectorAll('[data-step]');
  let index = 0;
  let start;
  const en = () => getLanguage() === 'en';

  function setZoom(active) {
    view.classList.toggle('enlarged', active);
    image.setAttribute('aria-pressed', String(active));
    view.scrollTop = view.scrollLeft = 0;
  }
  function show(next) {
    index = (next + slides.length) % slides.length;
    setZoom(false);
    const lang = en() ? 2 : 1;
    const slide = slides[index];
    steps.forEach((button, i) => {
      button.textContent = `0${i + 1} ${slides[i][lang]}`;
      button.setAttribute('aria-current', i === index ? 'step' : 'false');
    });
    dialog.querySelector('[data-move="-1"]').ariaLabel = en() ? 'Previous slide' : '上一张';
    dialog.querySelector('[data-move="1"]').ariaLabel = en() ? 'Next slide' : '下一张';
    image.alt = slide[lang + 2];
    image.src = `${slide[0]}_${en() ? 'EN' : 'ZH'}.webp?v=1222`;
    dialog.querySelector('.ps-gallery-status').textContent = `${index + 1} / ${slides.length} ${slide[lang]}`;
  }
  dialog.querySelectorAll('[data-move]').forEach(button => {
    button.onclick = () => show(index + Number(button.dataset.move));
  });
  steps.forEach((button, i) => button.onclick = () => show(i));
  image.setAttribute('role', 'button');
  image.tabIndex = 0;
  image.onclick = () => setZoom(!view.classList.contains('enlarged'));
  image.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      image.click();
    }
  };
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
    if (event.target.matches('[data-step]')) steps[index].focus();
  });
  view.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && !view.classList.contains('enlarged') ? event.touches[0] : null;
  }, {passive: true});
  view.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) {
      event.preventDefault();
      show(index + (dx < 0 ? 1 : -1));
    }
    start = null;
  }, {passive: false});
  return () => {
    show(0);
    dialog.showModal();
  };
};
