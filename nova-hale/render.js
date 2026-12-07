// Small render helpers shared by the home and about pages.
import { escapeHtml as e } from './site.js';

export function renderServices(el, services) {
  el.innerHTML = services.map((s) => `
    <article class="service">
      <h3>${e(s.title)}</h3>
      <p>${e(s.text)}</p>
      <ul>${s.items.map((i) => `<li>${e(i)}</li>`).join('')}</ul>
    </article>`).join('');
}

export function renderProcess(el, steps) {
  el.innerHTML = steps.map((s, i) => `
    <li>
      <span class="step-num" aria-hidden="true">${i + 1}</span>
      <span class="step-name">${e(s.name)}</span>
      <span class="step-time">${e(s.time)}</span>
      <span class="step-text">${e(s.text)}</span>
    </li>`).join('');
}

function cvList(title, rows) {
  return `
    <div class="cv-section">
      <h3 class="cv-heading">${e(title)}</h3>
      <ol class="cv-list">${rows.map((r) => `
        <li>
          <span class="cv-years">${e(r.years)}</span>
          <span class="cv-entry">
            <span class="cv-role">${e(r.title)}</span>
            <span class="cv-place">${e(r.place)}</span>
            ${r.text ? `<span class="cv-text">${e(r.text)}</span>` : ''}
          </span>
        </li>`).join('')}
      </ol>
    </div>`;
}

export function renderCV(el, cv) {
  el.innerHTML = `
    ${cvList('Experience', cv.experience)}
    ${cvList('Education', cv.education)}
    ${cvList('Teaching', cv.teaching)}
    <div class="cv-section">
      <h3 class="cv-heading">Skills and tools</h3>
      <dl class="cv-skills">${cv.skills.map((g) => `
        <div><dt>${e(g.group)}</dt><dd>${g.items.map(e).join(', ')}</dd></div>`).join('')}
      </dl>
    </div>`;
}
