// PortfolioCard — pure helpers
export const STORAGE_KEY = 'portfolio-card:state:v1';

export function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function avatarColor(name) {
  // deterministic color from name
  let hash = 0;
  for (let i = 0; i < String(name || '').length; i++) {
    hash = ((hash << 5) - hash) + String(name).charCodeAt(i);
    hash |= 0;
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 65%, 45%)`;
}

export function normalizePerson(raw) {
  const r = raw || {};
  return {
    name: String(r.name || '').trim().slice(0, 60) || 'Tên của bạn',
    title: String(r.title || '').trim().slice(0, 80) || 'Hồ sơ cá nhân',
    bio: String(r.bio || '').trim().slice(0, 400),
    email: String(r.email || '').trim().slice(0, 120),
    website: String(r.website || '').trim().slice(0, 120),
    location: String(r.location || '').trim().slice(0, 80),
    avatarColor: /^hsl\(/.test(r.avatarColor || '') ? r.avatarColor : avatarColor(r.name),
  };
}

export function normalizeProject(raw) {
  const r = raw || {};
  const name = String(r.name || '').trim().slice(0, 80);
  if (!name) return null;
  return {
    id: r.id || genId('p'),
    name,
    description: String(r.description || '').trim().slice(0, 200),
    tech: String(r.tech || '').trim().slice(0, 200),
    link: String(r.link || '').trim().slice(0, 200),
    year: Math.max(1990, Math.min(2100, Math.round(Number(r.year) || new Date().getFullYear()))),
  };
}

export function normalizeLink(raw) {
  const r = raw || {};
  const label = String(r.label || '').trim().slice(0, 40);
  const url = String(r.url || '').trim().slice(0, 200);
  if (!label || !url) return null;
  return { id: r.id || genId('l'), label, url };
}

export function normalizeSkills(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map(s => String(s || '').trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 24);
}

export function normalizeState(raw) {
  const base = { version: 1, personal: normalizePerson({}), projects: [], skills: [], links: [] };
  if (!raw || typeof raw !== 'object') return base;
  return {
    version: 1,
    personal: normalizePerson(raw.personal),
    projects: Array.isArray(raw.projects) ? raw.projects.map(normalizeProject).filter(Boolean).slice(0, 12) : [],
    skills: normalizeSkills(raw.skills),
    links: Array.isArray(raw.links) ? raw.links.map(normalizeLink).filter(Boolean).slice(0, 12) : [],
  };
}

export function validateState(raw) {
  return normalizeState(raw);
}

export function projectCount(state) {
  return Array.isArray(state?.projects) ? state.projects.length : 0;
}

export function skillCount(state) {
  return Array.isArray(state?.skills) ? state.skills.length : 0;
}

export function linkCount(state) {
  return Array.isArray(state?.links) ? state.links.length : 0;
}

export function shareTags(state) {
  const skills = Array.isArray(state?.skills) ? state.skills : [];
  const tech = Array.isArray(state?.projects)
    ? state.projects.flatMap(p => (p.tech || '').split(',').map(s => s.trim()).filter(Boolean))
    : [];
  return [...new Set([...skills, ...tech])].slice(0, 12);
}

export function personalHeadline(state) {
  const p = state?.personal || {};
  const title = p.title || 'Hồ sơ cá nhân';
  const loc = p.location ? ` · ${p.location}` : '';
  return `${title}${loc}`;
}

export function exportJson(state) {
  return JSON.stringify(normalizeState(state), null, 2);
}

export function generateShareText(state) {
  const p = state?.personal || {};
  const projects = state?.projects || [];
  const lines = [
    `👤 ${p.name || 'Tên'} — ${p.title || 'Hồ sơ'}`,
    p.bio ? `"${p.bio}"` : '',
    '',
    `${projectCount(state)} dự án · ${skillCount(state)} kỹ năng · ${linkCount(state)} liên kết`,
  ];
  if (projects.length) {
    lines.push('\nDự án nổi bật:');
    projects.slice(0, 4).forEach(pr => lines.push(`- ${pr.name} (${pr.year})`));
  }
  if (p.email) lines.push(`\n📧 ${p.email}`);
  if (p.website) lines.push(`🌐 ${p.website}`);
  return lines.filter(Boolean).join('\n');
}

export function genId(prefix = 'p') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
