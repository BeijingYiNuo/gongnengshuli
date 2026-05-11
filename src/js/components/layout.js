import { qs, createEl } from '../utils/dom.js';

const NAV_SECTIONS = [
  {
    label: '主菜单',
    items: [
      { key: 'dashboard', label: '工作台', href: '/index.html', icon: 'dashboard' },
    ],
  },
  {
    label: '招聘管理',
    items: [
      { key: 'resumes', label: '简历管理', href: '/resumes.html', icon: 'resume' },
      { key: 'interviews', label: '面试管理', href: '/interviews.html', icon: 'interview' },
      { key: 'reports', label: '面试报告', href: '/reports.html', icon: 'report' },
      { key: 'results', label: '录用管理', href: '/results.html', icon: 'result' },
    ],
  },
];

const ICONS = {
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>`,
  resume: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  interview: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  report: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`,
  result: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
};

const COLLAPSE_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`;
const EXPAND_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>`;

function getCollapsed() {
  return localStorage.getItem('sidebar_collapsed') === 'true';
}

function setCollapsed(val) {
  localStorage.setItem('sidebar_collapsed', val ? 'true' : 'false');
}

export function initLayout(activePage) {
  const app = qs('#app');
  const collapsed = getCollapsed();

  if (collapsed) {
    document.body.classList.add('sidebar-collapsed');
  }

  // Sidebar
  const sidebar = createEl('aside', { className: 'app-sidebar' });

  // Brand
  const brand = createEl('div', { className: 'app-sidebar__brand' });
  brand.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
    <span class="app-sidebar__brand-text">HR<span>招聘助手</span></span>
  `;
  sidebar.appendChild(brand);

  // Nav
  const nav = createEl('nav', { className: 'app-sidebar__nav' });

  NAV_SECTIONS.forEach(section => {
    const sectionLabel = createEl('div', {
      className: 'app-sidebar__section',
      textContent: section.label,
    });
    nav.appendChild(sectionLabel);

    section.items.forEach(item => {
      const isActive = item.key === activePage;
      const link = createEl('a', {
        className: `app-sidebar__link ${isActive ? 'active' : ''}`,
        href: item.href,
      });
      link.innerHTML = `
        <span class="app-sidebar__link-icon">${ICONS[item.icon]}</span>
        <span class="app-sidebar__link-label">${item.label}</span>
      `;
      link.title = item.label; // tooltip for collapsed state
      nav.appendChild(link);
    });
  });

  sidebar.appendChild(nav);

  // Footer
  const footer = createEl('div', { className: 'app-sidebar__footer' });
  footer.innerHTML = '<span class="app-sidebar__footer-text">© 2026 HR Assistant</span>';
  sidebar.appendChild(footer);

  app.appendChild(sidebar);

  // Top header (thin)
  const header = createEl('header', { className: 'app-header' });
  header.innerHTML = `
    <button class="app-header__toggle" id="sidebar-toggle" title="${collapsed ? '展开侧边栏' : '折叠侧边栏'}">
      ${collapsed ? EXPAND_ICON : COLLAPSE_ICON}
    </button>
    <div class="app-header__user">
      <div class="app-header__avatar">HR</div>
      <span>HR 管理员</span>
    </div>
  `;
  app.appendChild(header);

  // Main content
  const main = createEl('main', { className: 'app-main', id: 'main-content' });
  app.appendChild(main);

  // Toggle logic
  const toggleBtn = document.getElementById('sidebar-toggle');
  toggleBtn.addEventListener('click', () => {
    const nowCollapsed = !document.body.classList.contains('sidebar-collapsed');
    if (nowCollapsed) {
      document.body.classList.add('sidebar-collapsed');
      toggleBtn.innerHTML = EXPAND_ICON;
      toggleBtn.title = '展开侧边栏';
    } else {
      document.body.classList.remove('sidebar-collapsed');
      toggleBtn.innerHTML = COLLAPSE_ICON;
      toggleBtn.title = '折叠侧边栏';
    }
    setCollapsed(nowCollapsed);
  });

  return main;
}
