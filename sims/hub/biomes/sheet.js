// A biome's teardown sheet: one scrolling page per biome in the viewer, opened from the biome's drawer group.
// Plan and section are drawn from the layout numbers, so they match the 3D stage.
import {A, A_H, A_T, BOSS, BOSS_PADS, eightLayout, JUMP_PADS, PORTALS, R_P, WALL_H} from './eight.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const pts = (poly) => poly.map(([x, y]) => `${x.toFixed(2)},${(-y).toFixed(2)}`).join(' ');

const C = {
  floor: '#4b4852', floor2: '#3c3943', wall: '#8d8896', band: '#5f9fd6', pad: '#f2d34a', boss: '#c0605a', eye: '#ff4a32',
  portal: '#5fd4c8', fall: '#c0281c', jump: '#ff8a3d', ink: '#ebe5dc', muted: '#a39cac', line: '#34303d',
};

/** Top-down plan of The Eight, north up, 1 unit = 1 m. */
function planSvg() {
  const L = eightLayout();
  const poly = (p, fill, extra = '') => `<polygon points="${pts(p)}" fill="${fill}" ${extra}/>`;
  const portals = PORTALS.flatMap(({r, n}) => Array.from({length: n}, (_, k) => {
    const a = ((k + 0.5) / n) * Math.PI * 2;
    return `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(-Math.sin(a) * r).toFixed(1)}" r="1.4" fill="none" stroke="${C.portal}" stroke-width=".6"/>`;
  }));
  const eyes = Array.from({length: BOSS.eyes}, (_, k) => {
    const a = ((k + 0.5) / BOSS.eyes) * Math.PI * 2;
    return `<circle cx="${(Math.cos(a) * BOSS.eyeR).toFixed(1)}" cy="${(-Math.sin(a) * BOSS.eyeR).toFixed(1)}" r="1.1" fill="${C.eye}"/>`;
  });
  const label = (x, y, t, c = C.ink, anchor = 'middle') => `<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}">${esc(t)}</text>`;
  return `<svg class="sheet-svg" viewBox="-100 -100 200 200" role="img" aria-labelledby="plan-t">
  <title id="plan-t">Plan of The Eight: centre octagon, terraces with cardinal slots, hall, four diagonal pockets, walls, see-through bands, boss-round pads and the boss.</title>
  <defs>
    <pattern id="hatch-band" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="${C.band}" stroke-width=".5" opacity=".55"/></pattern>
    <pattern id="hatch-pad" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="2" stroke="${C.pad}" stroke-width=".45" opacity=".7"/></pattern>
    <marker id="throw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="${C.jump}"/></marker>
  </defs>
  ${L.pockets.map((p) => poly(p.verts, C.floor2, `stroke="${C.fall}" stroke-width=".5" stroke-dasharray="2 1.4"`)).join('')}
  ${L.hall.map((q) => poly(q, C.floor)).join('')}
  ${poly(L.floor, C.floor)}
  ${L.mouths.map((q) => poly(q, C.floor)).join('')}
  ${L.terraces.map((q) => poly(q, C.floor2, `stroke="#5d5a63" stroke-width=".3"`)).join('')}
  ${L.walls.map((q) => poly(q, C.wall)).join('')}
  ${L.bands.map((b) => b.polys.map((q) => poly(q, 'url(#hatch-band)', `stroke="${C.band}" stroke-width=".6" fill-opacity="1"`)).join('')).join('')}
  ${L.pads.map((p) => poly(L.padQuad(p), 'url(#hatch-pad)', `stroke="${C.pad}" stroke-width=".6"`)).join('')}
  ${portals.join('')}
  ${JUMP_PADS.map(({from: [x0, y0], to: [x1, y1], gate}) => `<line x1="${x0.toFixed(1)}" y1="${(-y0).toFixed(1)}" x2="${x1.toFixed(1)}" y2="${(-y1).toFixed(1)}" stroke="${C.jump}" stroke-width=".5" stroke-dasharray="${gate ? '1.2 1' : '0'}" marker-end="url(#throw)"/><circle cx="${x0.toFixed(1)}" cy="${(-y0).toFixed(1)}" r="1.5" fill="${C.jump}"/>`).join('')}
  <circle r="${BOSS.mantleR}" fill="${C.boss}" fill-opacity=".55" stroke="${C.boss}" stroke-width=".6"/>
  ${eyes.join('')}
  <g class="svg-labels">
    ${label(0, -63, 'Hall')}
    ${label(0, -46.5, 'N slot')}
    ${label(-30, -26, 'Low band 7.5', C.band)}
    ${label(30, 32, 'Low band 7.5', C.band)}
    ${label(-41, 3, 'High 15', C.band)}
    ${label(41, 3, 'High 15', C.band)}
    ${label(R_P * 0.7071, -R_P * 0.7071 + 1.5, 'NE pocket')}
    ${label(R_P * 0.7071, -R_P * 0.7071 + 7, 'fall past the rim', C.fall)}
    ${label(0, 14.5, 'Boss, 20 m mantle', C.ink)}
    ${label(-47, -47, 'Terrace 2.5')}
    <g transform="translate(-92 92)"><line x1="0" y1="0" x2="20" y2="0" stroke="${C.ink}" stroke-width=".8"/><line x1="0" y1="-1.5" x2="0" y2="1.5" stroke="${C.ink}" stroke-width=".8"/><line x1="20" y1="-1.5" x2="20" y2="1.5" stroke="${C.ink}" stroke-width=".8"/>${label(10, -3, '20 m')}</g>
    <g transform="translate(90 -90)">${label(0, 0, 'N')}<path d="M0 3 L-2 8 L0 6.6 L2 8 Z" fill="${C.ink}"/></g>
  </g>
</svg>`;
}

/** Section from the centre out to the north-east pocket: heights true to scale, 1 unit = 1 m. */
function sectionSvg() {
  const W = 98;
  const H = 36;
  const y = (h) => H - h; // svg y for height h
  const rect = (r0, r1, h0, h1, fill, extra = '') => `<rect x="${r0}" y="${y(h1)}" width="${r1 - r0}" height="${h1 - h0}" fill="${fill}" ${extra}/>`;
  const label = (x, yy, t, c = C.ink, anchor = 'start') => `<text x="${x}" y="${yy}" fill="${c}" text-anchor="${anchor}">${esc(t)}</text>`;
  const crown = BOSS_PADS.find((p) => p.tier === 'Crown');
  const spire = BOSS_PADS.find((p) => p.tier === 'Spire');
  const ticks = [0, 2.5, 7.5, 15, 21, 27, 32].map((h) => `<line x1="-2" y1="${y(h)}" x2="${W}" y2="${y(h)}" stroke="${C.line}" stroke-width=".15"/>${label(-3, y(h) + 0.9, h, C.muted, 'end')}`).join('');
  const mantle = `M0 ${y(BOSS.underside)} L6 ${y(BOSS.underside - 0.3)} L9.4 ${y(BOSS.underside + 0.6)} L10 ${y(11)} L9.6 ${y(13)} L8 ${y(15)} L6.5 ${y(16.2)} L4 ${y(17.4)} L0 ${y(BOSS.crown)} Z`;
  const arms = [2.5, 6.5].map((x) => `<path d="M${x} ${y(BOSS.underside)} q -1 3.5 0.6 7.2" stroke="#8c4a42" stroke-width="1.1" fill="none"/>`).join('');
  return `<svg class="sheet-svg sheet-section" viewBox="-9 -2 ${W + 11} ${H + 6}" role="img" aria-labelledby="sec-t">
  <title id="sec-t">Section from the centre to the north-east pocket. Floor 0, terraces 2.5, low band 7.5, high band 15, crown pads 21, spire pads 27, walls 32, portal rings 33. The boss mantle spans 8 to 18 m.</title>
  ${ticks}
  ${rect(0, A, -1, 0, C.floor)}
  ${rect(A, A_T, -0.5, 2.5, C.floor2)}
  ${rect(A_T, R_P + 20, -1, 0, C.floor2)}
  <line x1="${R_P + 20}" y1="${y(0)}" x2="${R_P + 20}" y2="${y(-2)}" stroke="${C.fall}" stroke-width=".5" stroke-dasharray="1 .7"/>
  ${rect(26, 36, 7, 7.5, 'url(#hatch-band)', `stroke="${C.band}" stroke-width=".3"`)}
  ${rect(32, 50, 14.5, 15, 'url(#hatch-band)', `stroke="${C.band}" stroke-width=".3"`)}
  ${rect(crown.r - 3, crown.r + 3, crown.top - 0.5, crown.top, 'url(#hatch-pad)', `stroke="${C.pad}" stroke-width=".3"`)}
  ${rect(spire.r - 3, spire.r + 3, spire.top - 0.5, spire.top, 'url(#hatch-pad)', `stroke="${C.pad}" stroke-width=".3" stroke-dasharray="1 .6"`)}
  <rect x="${A_H}" y="${y(WALL_H)}" width="4" height="${WALL_H}" fill="${C.wall}" fill-opacity=".35" stroke="${C.wall}" stroke-width=".2" stroke-dasharray="1 .8"/>
  ${[40, 66].map((r) => `<circle cx="${r}" cy="${y(33)}" r="1.2" fill="none" stroke="${C.portal}" stroke-width=".4"/>`).join('')}
  <path d="${mantle}" fill="${C.boss}" fill-opacity=".75"/>
  ${arms}
  <circle cx="${BOSS.eyeR}" cy="${y(BOSS.eyeY)}" r="0.9" fill="${C.eye}"/>
  <line x1="${spire.r}" y1="${y(spire.top + 1.6)}" x2="${BOSS.eyeR + 0.6}" y2="${y(BOSS.eyeY + 0.5)}" stroke="${C.eye}" stroke-width=".25" stroke-dasharray=".8 .5"/>
  <line x1="33" y1="${y(15 + 1.6)}" x2="${BOSS.eyeR + 0.9}" y2="${y(BOSS.eyeY)}" stroke="${C.eye}" stroke-width=".25" stroke-dasharray=".8 .5" opacity=".6"/>
  <rect x="44" y="${y(2.5 + 1.8)}" width=".6" height="1.8" fill="${C.ink}"/>
  <g class="svg-labels">
    ${label(1, y(-0.2) + 2.6, 'Centre floor')}
    ${label(A + 0.5, y(2.5) - 0.7, 'Terrace')}
    ${label(A_T + 1, y(0) - 0.7, 'Hall to the pocket')}
    ${label(26, y(7.5) - 0.9, 'Low band, see-through', C.band)}
    ${label(36, y(15) - 0.9, 'High band, see-through', C.band)}
    ${label(crown.r + 3.6, y(crown.top) + 0.2, 'Crown pad', C.pad)}
    ${label(spire.r + 3.6, y(spire.top) + 0.2, 'Spire pad', C.pad)}
    ${label(A_H - 0.5, y(WALL_H) - 0.8, 'Walls 32, off this cut', C.muted)}
    ${label(46, y(33) - 1.6, 'Portal rings 33', C.portal)}
    ${label(11, y(BOSS.underside) + 1.6, 'Boss shell, 8 to 18 m', C.boss)}
    ${label(45.2, y(4.4) - 0.5, 'Player 1.8', C.muted)}
  </g>
</svg>`;
}

const table = (head, rows) => `<div class="sheet-table-wrap"><table class="sheet-table"><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
const figs = (id, items) => `<div class="sheet-gallery">${items.map(([src, cap]) => `<figure><a href="biomes/${id}/${src}" target="_blank" rel="noopener"><img src="biomes/${id}/${src}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>`;

/** The full sheet for a biome. b: the roster biome; t: its teardown (biomes/<id>.js). */
export function sheetHtml(b, t) {
  return `
  <article class="sheet-doc">
    <header class="sheet-head">
      <div class="info-eyebrow">Layer ${b.layer} · ${esc(b.sin)} · teaches ${esc(b.move)} · updated ${t.updated}</div>
      <h1>${esc(b.name)} teardown</h1>
      <p class="sheet-status">${esc(t.status)}</p>
      <p class="sheet-actions"><a class="btn" href="#${b.id}">Open the arena in 3D</a> <a class="btn" href="#${b.prince.id}">${esc(b.prince.name)}</a></p>
    </header>

    <section class="sheet-sec" aria-labelledby="s-layout">
      <h2 id="s-layout">Layout: ${esc(t.layout.name)}</h2>
      <p>${esc(t.layout.by)}'s whitebox, ${esc(t.layout.where)}. ${esc(t.layout.picked)}</p>
      <div class="sheet-figs">
        <figure>${planSvg()}<figcaption>Plan, north up. Hatched blue: one-way bands. Hatched gold: boss-round pads, rising through the fight. Red dashes: pocket rims that are a fall. Teal rings: portal spawns. Orange dots: jump pads, with an arrow to where each throws you; dashed arrows fire only while their boss pad is up.</figcaption></figure>
        <figure>${sectionSvg()}<figcaption>Section from the centre to the north-east pocket, heights to scale. Red dashes: sight lines to the top weak spots from a spire pad and from the high band.</figcaption></figure>
      </div>
      ${table(['Surface', 'Top (m)', 'Where', 'Getting up', 'See-through'], t.tiers)}
      ${t.jump ? `<h3>Jump pads</h3>
      <p>${esc(t.jump.note)}</p>
      ${table(['Pads', 'From', 'Throws to', 'Fires'], t.jump.rows)}
      <div class="sheet-gallery sheet-wide">${t.jump.shots.map(([src, cap]) => `<figure><a href="biomes/${t.id}/${src}" target="_blank" rel="noopener"><img src="biomes/${t.id}/${src}" alt="${esc(cap)}" loading="lazy"></a><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>` : ''}
    </section>

    <section class="sheet-sec sheet-rule" aria-labelledby="s-plat">
      <h2 id="s-plat">Platforms are see-through</h2>
      <p>${esc(t.platforms)}</p>
    </section>

    <section class="sheet-sec" aria-labelledby="s-boss">
      <h2 id="s-boss">Boss on this layout</h2>
      <p>${esc(t.boss.summary)}</p>
      <dl class="spec sheet-spec">${t.boss.rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      ${t.art.boss ? figs(t.id, t.art.boss).replace('sheet-gallery', 'sheet-gallery sheet-wide') : ''}
      <h3>Who sees the weak spots</h3>
      ${table(['Standing on', 'Sees'], t.boss.sight)}
      <h3>Boss-round pads <span class="chip chip-game">Approved</span></h3>
      <p>${esc(t.boss.pads)}</p>
      ${t.boss.phases ? table(['Fight moment', 'Pads that rise'], t.boss.phases) : ''}
    </section>

    <section class="sheet-sec" aria-labelledby="s-art">
      <h2 id="s-art">Art</h2>
      ${t.art.kitFit ? `<h3>Stage kit: fit to the whitebox</h3>
      <p class="info-small">${esc(t.art.kitFitNote)}</p>
      <div class="sheet-gallery">${t.art.kitFit.map(([src, cap, verdict]) => `<figure><a href="biomes/${t.id}/${src}" target="_blank" rel="noopener"><img src="biomes/${t.id}/${src}" alt="${esc(cap)}" loading="lazy"></a><figcaption><strong>${esc(cap)}.</strong> ${esc(verdict)}</figcaption></figure>`).join('')}</div>` : ''}
      ${t.art.unity ? `<h3>In Unity now: Level 26</h3>
      <p class="info-small">${esc(t.art.unityNote)}</p>
      ${figs(t.id, t.art.unity)}` : ''}
      ${t.art.look ? `<h3>Look polish: rounds</h3>
      <p class="info-small">${esc(t.art.look.note)}</p>
      ${table(['Round', 'Critic said', 'Change'], t.art.look.rounds)}
      <div class="sheet-gallery sheet-wide">${figs(t.id, t.art.look.sheets).slice('<div class="sheet-gallery">'.length, -'</div>'.length)}</div>
      <h3>Look polish: paintover targets</h3>
      ${figs(t.id, t.art.look.paint)}
      <h3>Look polish: still open</h3>
      <ul>${t.art.look.gaps.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
      <h3>Arena kit and whitebox</h3>
      <p class="info-small">${esc(t.art.arenaNote)}</p>
      ${figs(t.id, t.art.arena)}
      ${t.art.models ? `<h3>Enemies: game models</h3>
      <p class="info-small">${esc(t.art.modelsNote)}</p>
      <div class="sheet-viewer" id="sheet-viewer" hidden><div class="sheet-viewer-gl"></div><div class="sheet-viewer-bar seg" role="group" aria-label="Clips"></div></div>
      <div class="sheet-strips"><div class="sheet-gallery">${t.art.models.map(([glb, src, name, note]) => `<figure><img src="biomes/${t.id}/${src}" alt="${esc(name)}, five views" loading="lazy"><figcaption><strong>${esc(name)}.</strong> ${esc(note)} <button type="button" class="btn sheet-spin" data-glb="${glb.includes('/') ? glb : `biomes/${t.id}/models/${glb}`}">Spin in 3D</button> <a href="${glb.includes('/') ? glb : `biomes/${t.id}/models/${glb}`}" download>GLB</a></figcaption></figure>`).join('')}</div></div>` : ''}
      ${t.art.pending ? `<h3>Enemies: newest exports</h3>
      <p class="info-small">${esc(t.art.pendingNote)}</p>
      ${figs(t.id, t.art.pending)}` : ''}
      ${t.art.views ? `<h3>Enemies: final views</h3>
      <p class="info-small">${esc(t.art.viewsNote)}</p>
      <div class="sheet-strips">${figs(t.id, t.art.views)}</div>
      ${figs(t.id, t.art.sheets)}` : ''}
      <h3>Enemies: earlier passes</h3>
      <p class="info-small">${esc(t.art.enemiesNote)}</p>
      ${figs(t.id, t.art.enemies)}
    </section>

    ${t.dogfood ? `<section class="sheet-sec" aria-labelledby="s-dog">
      <h2 id="s-dog">Playtest: blind dogfood</h2>
      ${t.dogfood.paused ? `<p class="sheet-status">${esc(t.dogfood.paused)}</p>` : ''}
      <details><summary>Show the run</summary>
      <p class="info-small">${esc(t.dogfood.note)}</p>
      <h3>Blockers</h3>
      <ul>${t.dogfood.blockers.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
      <h3>Findings</h3>
      <ul>${t.dogfood.findings.map(([f, v, c]) => `<li><strong>${esc(f)}</strong> ${esc(v)} <span class="info-eyebrow">${c === 'report' ? 'from the report' : `${esc(c)} critics`}</span></li>`).join('')}</ul>
      ${figs(t.id, t.dogfood.frames)}
      </details>
    </section>` : ''}

    <section class="sheet-sec" aria-labelledby="s-open">
      <h2 id="s-open">Open questions</h2>
      <ul>${t.open.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
    </section>

    <section class="sheet-sec" aria-labelledby="s-src">
      <h2 id="s-src">Sources and log</h2>
      <p>${t.layout.links.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join(' · ')}</p>
      <ul class="sheet-log">${t.log.map(([d, s]) => `<li><span class="info-eyebrow">${d}</span> ${esc(s)}</li>`).join('')}</ul>
    </section>
  </article>`;
}
