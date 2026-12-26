// PortfolioCard — app logic
import {
  STORAGE_KEY, initials, avatarColor, normalizePerson, normalizeProject,
  normalizeLink, normalizeSkills, normalizeState, projectCount, skillCount,
  linkCount, shareTags, personalHeadline, exportJson, generateShareText, genId,
} from './js/utils.js';
import { SEED_PERSONAL, SEED_PROJECTS, SEED_SKILLS, SEED_LINKS } from './js/data.js';

const $ = id => document.getElementById(id);

let state = load();
let draftProjects = null;
let draftLinks = null;

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    const normalized = normalizeState(parsed);
    if (!normalized.personal?.name) return seed();
    return normalized;
  } catch {
    return seed();
  }
}

function seed() {
  const projects = SEED_PROJECTS.map(p => normalizeProject({ ...p, id: p.id || genId('p') })).filter(Boolean);
  const links = SEED_LINKS.map(l => normalizeLink({ ...l, id: l.id || genId('l') })).filter(Boolean);
  const s = normalizeState({
    personal: normalizePerson(SEED_PERSONAL),
    projects,
    skills: normalizeSkills(SEED_SKILLS),
    links,
  });
  save(s);
  return s;
}

function save(s = state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2200);
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function setView(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === name));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
  if (name === 'preview') renderPreview();
  if (name === 'editor') renderEditor();
  if (name === 'export') renderExport();
}

// ---------- preview ----------
function renderPreview() {
  const p = state.personal;
  const avatar = avatarColor(p.name);
  const initials = (p.name || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const tags = shareTags(state);

  $('topbarStats').innerHTML = `<span class="stat-pill">📦 <strong>${projectCount(state)}</strong> dự án</span><span class="stat-pill">🛠️ <strong>${skillCount(state)}</strong> kỹ năng</span><span class="stat-pill">🔗 <strong>${linkCount(state)}</strong> liên kết</span>`;

  $('portfolioPreview').innerHTML = `
    <div class="pc-hero">
      <div class="pc-avatar" style="background:linear-gradient(135deg, ${avatar}, #7c3a0d)">${escapeHtml(initials)}</div>
      <div>
        <div class="pc-name">${escapeHtml(p.name)}</div>
        <div class="pc-title">${escapeHtml(p.title)}</div>
        ${p.bio ? `<div class="pc-bio">${escapeHtml(p.bio)}</div>` : ''}
        ${p.location ? `<div class="pc-bio" style="font-size:0.82rem;color:var(--muted)">📍 ${escapeHtml(p.location)}</div>` : ''}
      </div>
    </div>
    ${state.links.length ? `<div class="pc-links">${state.links.map(l => `<a class="pc-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label)} ↗</a>`).join('')}</div>` : ''}
    ${tags.length ? `<div class="pc-section"><div class="pc-section-title">Kỹ năng nổi bật</div><div class="pc-skills">${tags.map(t => `<span class="pc-skill">${escapeHtml(t)}</span>`).join('')}</div></div>` : ''}
    ${state.projects.length ? `<div class="pc-section"><div class="pc-section-title">Dự án (${state.projects.length})</div><div class="pc-projects">${state.projects.map(pr => `
      <div class="pc-project">
        <div class="pc-project-head"><div class="pc-project-name">${escapeHtml(pr.name)}</div><div class="pc-project-year">${pr.year}</div></div>
        ${pr.description ? `<div class="pc-project-desc">${escapeHtml(pr.description)}</div>` : ''}
        ${pr.tech ? `<div class="pc-project-tech">${escapeHtml(pr.tech)}</div>` : ''}
        ${pr.link ? `<div class="pc-project-tech"><a href="${escapeHtml(pr.link)}" target="_blank" rel="noopener" style="color:var(--accent)">🔗 Xem dự án</a></div>` : ''}
      </div>`).join('')}</div></div>` : ''}
    <div class="pc-footer">
      <span>© ${new Date().getFullYear()} ${escapeHtml(p.name)}</span>
      <span>${p.email ? `📧 <a href="mailto:${escapeHtml(p.email)}">${escapeHtml(p.email)}</a>` : ''}${p.website ? ` · 🌐 <a href="${escapeHtml(p.website)}" target="_blank" rel="noopener">${escapeHtml(p.website)}</a>` : ''}</span>
    </div>`;
}

// ---------- editor ----------
function renderEditor() {
  if (draftProjects === null) draftProjects = state.projects.map(p => ({ ...p }));
  if (draftLinks === null) draftLinks = state.links.map(l => ({ ...l }));

  $('eName').value = state.personal.name;
  $('eTitle').value = state.personal.title;
  $('eEmail').value = state.personal.email;
  $('eWebsite').value = state.personal.website;
  $('eLocation').value = state.personal.location;
  $('eBio').value = state.personal.bio;

  renderSkills();
  renderProjectsEditor();
  renderLinksEditor();
}

function renderSkills() {
  $('skillsWrap').innerHTML = state.skills.length
    ? state.skills.map((s, i) => `<span class="skill-chip">${escapeHtml(s)}<button data-action="del-skill" data-index="${i}" aria-label="Xóa">✕</button></span>`).join('')
    : '<div class="empty">Chưa có kỹ năng</div>';
  $('skillsWrap').querySelectorAll('[data-action="del-skill"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.index);
      state.skills.splice(i, 1);
      renderSkills();
      renderPreviewSoon();
    });
  });
}

function renderProjectsEditor() {
  $('projectsEditor').innerHTML = draftProjects.length
    ? draftProjects.map((p, i) => `
      <div class="project-row" data-index="${i}">
        <div class="project-row-head">
          <input class="proj-name" data-field="name" data-index="${i}" value="${escapeHtml(p.name)}" placeholder="Tên dự án" maxlength="80">
          <button class="project-del" data-action="del-project" data-index="${i}">✕ Xóa</button>
        </div>
        <input class="proj-year" data-field="year" data-index="${i}" type="number" min="1990" max="2100" value="${p.year}" placeholder="Năm">
        <input class="proj-desc" data-field="description" data-index="${i}" value="${escapeHtml(p.description)}" placeholder="Mô tả" maxlength="200">
        <input class="proj-tech" data-field="tech" data-index="${i}" value="${escapeHtml(p.tech)}" placeholder="Công nghệ (phẩy)" maxlength="200">
        <input class="proj-link" data-field="link" data-index="${i}" value="${escapeHtml(p.link)}" placeholder="Liên kết" maxlength="200">
      </div>`).join('')
    : '<div class="empty">Chưa có dự án</div>';

  $('projectsEditor').querySelectorAll('[data-field]').forEach(input => {
    input.addEventListener('input', e => {
      const i = Number(e.target.dataset.index);
      const field = e.target.dataset.field;
      draftProjects[i][field] = field === 'year' ? Number(e.target.value) || new Date().getFullYear() : e.target.value;
      renderPreviewSoon();
    });
  });
  $('projectsEditor').querySelectorAll('[data-action="del-project"]').forEach(btn => {
    btn.addEventListener('click', () => {
      draftProjects.splice(Number(btn.dataset.index), 1);
      renderProjectsEditor();
      renderPreviewSoon();
    });
  });
}

function renderLinksEditor() {
  $('linksEditor').innerHTML = draftLinks.length
    ? draftLinks.map((l, i) => `
      <div class="link-row" data-index="${i}">
        <input class="link-label" data-field="label" data-index="${i}" value="${escapeHtml(l.label)}" placeholder="Label" maxlength="40">
        <input class="link-url" data-field="url" data-index="${i}" value="${escapeHtml(l.url)}" placeholder="https://..." maxlength="200">
        <button class="link-del" data-action="del-link" data-index="${i}">✕</button>
      </div>`).join('')
    : '<div class="empty">Chưa có liên kết</div>';

  $('linksEditor').querySelectorAll('[data-field]').forEach(input => {
    input.addEventListener('input', e => {
      const i = Number(e.target.dataset.index);
      draftLinks[i][e.target.dataset.field] = e.target.value;
      renderPreviewSoon();
    });
  });
  $('linksEditor').querySelectorAll('[data-action="del-link"]').forEach(btn => {
    btn.addEventListener('click', () => {
      draftLinks.splice(Number(btn.dataset.index), 1);
      renderLinksEditor();
      renderPreviewSoon();
    });
  });
}

let previewTimer = null;
function renderPreviewSoon() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    // merge drafts into state for preview only
    const merged = {
      ...state,
      personal: normalizePerson({
        name: $('eName').value, title: $('eTitle').value, bio: $('eBio').value,
        email: $('eEmail').value, website: $('eWebsite').value, location: $('eLocation').value,
      }),
      projects: draftProjects.map(p => normalizeProject(p)).filter(Boolean),
      links: draftLinks.map(l => normalizeLink(l)).filter(Boolean),
    };
    state = merged; // live-update preview
    renderPreview();
  }, 400);
}

function addSkill() {
  const skill = prompt('Nhập kỹ năng mới:');
  if (!skill || !skill.trim()) return;
  state.skills = [...state.skills, skill.trim()];
  renderSkills();
  renderPreview();
}

function addProject() {
  draftProjects.push({ id: genId('p'), name: '', description: '', tech: '', link: '', year: new Date().getFullYear() });
  renderProjectsEditor();
}

function addLink() {
  draftLinks.push({ id: genId('l'), label: '', url: '' });
  renderLinksEditor();
}

function saveEditor() {
  state.personal = normalizePerson({
    name: $('eName').value,
    title: $('eTitle').value,
    bio: $('eBio').value,
    email: $('eEmail').value,
    website: $('eWebsite').value,
    location: $('eLocation').value,
  });
  state.projects = draftProjects.map(p => normalizeProject(p)).filter(Boolean);
  state.links = draftLinks.map(l => normalizeLink(l)).filter(Boolean);
  save();
  draftProjects = null;
  draftLinks = null;
  renderPreview();
  toast('Đã lưu hồ sơ 💾');
}

// ---------- export ----------
function renderExport() {
  $('shareText').textContent = generateShareText(state);
}

function exportJsonClick() {
  const data = exportJson(state);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `portfolio-${(state.personal.name || 'card').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast('Đã tải JSON 📄');
}

function copyShareText() {
  const text = generateShareText(state);
  navigator.clipboard.writeText(text).then(() => toast('Đã sao chép đoạn chia sẻ 📋')).catch(() => toast('Không thể sao chép'));
}

// ---------- init ----------
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => setView(t.dataset.view)));
  $('btnSaveEditor').addEventListener('click', saveEditor);
  $('btnAddSkill').addEventListener('click', addSkill);
  $('btnAddProject').addEventListener('click', addProject);
  $('btnAddLink').addEventListener('click', addLink);
  $('btnExportJson').addEventListener('click', exportJsonClick);
  $('btnCopyShare').addEventListener('click', copyShareText);
  // live preview on personal form input
  ['eName', 'eTitle', 'eEmail', 'eWebsite', 'eLocation', 'eBio'].forEach(id => {
    $(id).addEventListener('input', renderPreviewSoon);
  });
  renderPreview();
});
