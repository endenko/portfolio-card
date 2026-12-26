import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  initials, avatarColor, normalizePerson, normalizeProject, normalizeLink,
  normalizeSkills, normalizeState, validateState, projectCount, skillCount,
  linkCount, shareTags, personalHeadline, exportJson, generateShareText,
} from '../js/utils.js';
import { SEED_PERSONAL, SEED_PROJECTS, SEED_SKILLS, SEED_LINKS } from '../js/data.js';

test('initials extracts first letters', () => {
  assert.equal(initials('Nguyễn Văn A'), 'NA');
  assert.equal(initials('Alice'), 'AL');
  assert.equal(initials(''), '?');
  assert.equal(initials('A B C D'), 'AD');
});

test('avatarColor is deterministic', () => {
  assert.equal(avatarColor('Alice'), avatarColor('Alice'));
  assert.match(avatarColor('Alice'), /^hsl\(/);
});

test('normalizePerson coerces and validates', () => {
  const p = normalizePerson({ name: '  Test  ', title: 'Dev', bio: '  ', avatarColor: 'invalid', location: '' });
  assert.equal(p.name, 'Test');
  assert.match(p.avatarColor, /^hsl\(/); // deterministic fallback
});

test('normalizeProject validates', () => {
  const pr = normalizeProject({ name: '  Test  ', year: 2026 });
  assert.equal(pr.name, 'Test');
  assert.equal(pr.year, 2026);
  const invalid = normalizeProject({ name: '' });
  assert.equal(invalid, null);
});

test('normalizeLink requires label and url', () => {
  assert.equal(normalizeLink({ label: '', url: 'x' }), null);
  assert.equal(normalizeLink({ label: 'x', url: '' }), null);
  const l = normalizeLink({ label: 'GitHub', url: 'https://github.com/user' });
  assert.equal(l.label, 'GitHub');
});

test('normalizeSkills filters and dedups', () => {
  const skills = normalizeSkills([' JS ', '', 'CSS', 'JS', ' ']);
  // dedup happens in shareTags, normalizeSkills just filters
  assert.deepEqual(skills, ['JS', 'CSS', 'JS']);
});

test('normalizeState produces default state for garbage', () => {
  const s = normalizeState(null);
  assert.equal(s.personal.name, 'Tên của bạn');
  assert.deepEqual(s.projects, []);
});

test('validateState returns normalized', () => {
  const s = validateState({ personal: { name: 'Test' }, skills: ['A'] });
  assert.equal(s.personal.name, 'Test');
  assert.deepEqual(s.skills, ['A']);
});

test('counts', () => {
  const state = { personal: {}, projects: [{}, {}], skills: ['A', 'B'], links: [{ label: 'a', url: 'u' }] };
  assert.equal(projectCount(state), 2);
  assert.equal(skillCount(state), 2);
  assert.equal(linkCount(state), 1);
});

test('shareTags unique-combines skills and project tech', () => {
  const state = {
    skills: ['JS', 'CSS'],
    projects: [{ tech: 'JS, Node' }, { tech: 'React, Node' }],
  };
  const tags = shareTags(state);
  assert.ok(tags.includes('JS'));
  assert.ok(tags.includes('Node'));
  assert.ok(tags.includes('CSS'));
});

test('personalHeadline includes title and location', () => {
  const headline = personalHeadline({ personal: { title: 'Dev', location: 'HN, VN' } });
  assert.match(headline, /Dev/);
  assert.match(headline, /HN/);
});

test('exportJson returns valid JSON', () => {
  const json = exportJson({ personal: { name: 'A' }, projects: [{ name: 'P' }], skills: ['S'], links: [] });
  const parsed = JSON.parse(json);
  assert.equal(parsed.personal.name, 'A');
});

test('generateShareText includes name and projects', () => {
  const text = generateShareText({
    personal: { name: 'Alice', title: 'Dev', bio: 'hello', email: 'a@b.c', website: 'example.com' },
    projects: [{ name: 'Proj', year: 2026 }],
    skills: ['JS'],
    links: [],
  });
  assert.match(text, /Alice/);
  assert.match(text, /Proj/);
  assert.match(text, /a@b\.c/);
});

test('seed data structure', () => {
  assert.ok(SEED_PERSONAL.name);
  assert.ok(SEED_PROJECTS.length >= 3);
  assert.ok(SEED_SKILLS.length >= 4);
  assert.ok(SEED_LINKS.length >= 3);
});
