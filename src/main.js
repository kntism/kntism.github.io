// 读取并渲染网站数据
const LANG_KEY = 'site_lang';

const I18N = {
  zh: {
    title: '{ 收藏夹 }',
    loading: '加载中…',
    failed: '网站数据加载失败',
    retry: '重试',
    switchTo: 'EN',
    switchLabel: '切换到英文',
  },
  en: {
    title: '{ Favorites }',
    loading: 'Loading...',
    failed: 'Failed to load sites',
    retry: 'Retry',
    switchTo: '中文',
    switchLabel: 'Switch to Chinese',
  },
};

let sitesCache = null;
let lang = localStorage.getItem(LANG_KEY) || (navigator.language.startsWith('zh') ? 'zh' : 'en');

function t(key) {
  return I18N[lang][key];
}

function applyChrome() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title = `${t('title')} | luling.xyz`;

  const pageTitle = document.getElementById('page-title');
  if (pageTitle) pageTitle.textContent = t('title');

  const toggle = document.getElementById('lang-toggle');
  if (toggle) {
    toggle.textContent = t('switchTo');
    toggle.setAttribute('aria-label', t('switchLabel'));
  }
}

function renderSites(sites) {
  const sitesContainer = document.getElementById('sites-container');
  if (!sitesContainer) return;

  sitesContainer.innerHTML = '';

  sites.forEach(site => {
    const siteCard = document.createElement('a');
    siteCard.href = site.toolUrl;
    siteCard.target = '_blank';
    siteCard.rel = 'noopener noreferrer';
    siteCard.className = 'site-card';

    const emoji = document.createElement('span');
    emoji.className = 'site-emoji';
    emoji.textContent = site.emoji;

    const content = document.createElement('div');
    content.className = 'site-content';

    const title = document.createElement('div');
    title.className = 'site-name';
    title.textContent = site.toolName;

    const description = document.createElement('div');
    description.className = 'site-description';
    description.textContent = lang === 'zh'
      ? site.chineseDescription || site.description
      : site.description;

    content.appendChild(title);
    content.appendChild(description);

    siteCard.appendChild(emoji);
    siteCard.appendChild(content);

    sitesContainer.appendChild(siteCard);
  });
}

function renderError() {
  const sitesContainer = document.getElementById('sites-container');
  if (!sitesContainer) return;

  sitesContainer.innerHTML = `
    <div class="error-message">
      <p>${t('failed')}</p>
      <button type="button" class="retry-btn">${t('retry')}</button>
    </div>
  `;

  const retryBtn = sitesContainer.querySelector('.retry-btn');
  if (retryBtn) retryBtn.addEventListener('click', loadSites);
}

async function loadSites() {
  const sitesContainer = document.getElementById('sites-container');
  if (!sitesContainer) return;

  sitesContainer.innerHTML = `<div class="loading-message">${t('loading')}</div>`;

  try {
    const response = await fetch('/content/sites.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    sitesCache = data.sites;
    renderSites(sitesCache);
  } catch (error) {
    console.error('Error loading sites:', error);
    renderError();
  }
}

function toggleLang() {
  lang = lang === 'zh' ? 'en' : 'zh';
  localStorage.setItem(LANG_KEY, lang);
  applyChrome();
  if (sitesCache) renderSites(sitesCache);
}

document.addEventListener('DOMContentLoaded', () => {
  applyChrome();
  const toggle = document.getElementById('lang-toggle');
  if (toggle) toggle.addEventListener('click', toggleLang);
  loadSites();
});
