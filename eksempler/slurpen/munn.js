// Munnen nederst. To lag: alt bak nudelen, og underleppa foran.
export class Munn {
  constructor(el) {
    const [b, f] = el.querySelectorAll('svg'); this.el = el;
    b.innerHTML = `<defs><clipPath id="gap"><path/></clipPath></defs><path class="ytre" fill="#FF7DB5"/><path class="sk" fill="#D9458A"/><path class="indre" fill="#4A0712"/><g clip-path="url(#gap)"><path class="svelg" fill="#2B0209"/><path class="tunge" fill="#FF6B4F"/><path class="tunge2" fill="none" stroke="#D92B16" stroke-width="7" stroke-linecap="round"/><g class="tenner"><path fill="#fff" d="M-150-160H150V-6C150 16 104 18 100 0C98 22 52 24 50 2C46 28 2 28 0 4C-2 28-46 28-50 2C-52 24-98 22-100 0C-104 18-150 16-150-6Z"/><path d="M-100-60V0M-50-60V2M0-60V4M50-60V2M100-60V0" stroke="#FFC3DC" stroke-width="5"/></g></g><path class="lys" fill="none" stroke="#FFD9E9" stroke-width="13" stroke-linecap="round"/>`;
    f.innerHTML = `<defs><clipPath id="nedi"><path/></clipPath></defs><path class="under" fill="#FF7DB5"/><path class="usk" fill="#D9458A"/><path class="lys2" fill="none" stroke="#FFD9E9" stroke-width="13" stroke-linecap="round"/><g clip-path="url(#nedi)"><g class="slikk" style="display:none"><path fill="#FF6B4F" d="M-46-60C-46 40-34 74 0 74S46 40 46-60Z"/><path d="M0-60V38" stroke="#D92B16" stroke-width="7" stroke-linecap="round"/></g></g>`;
    this.q = s => el.querySelector(s); this.p = { w: 150, h: 78, s: 0, t: 46 }; this.v = { w: 0, h: 0, s: 0, t: 0 }; this.to = { ...this.p }; this.lick = -1; this.draw();
  }
  pose(k) { this.to = { apen: { w: 150, h: 78, s: 0, t: 46 }, slurp: { w: 30, h: 26, s: -6, t: 62 }, glad: { w: 178, h: 4, s: 58, t: 40 }, slikk: { w: 168, h: 10, s: 52, t: 42 } }[k]; this.navn = k; }
  step(t) {
    for (const k in this.p) { this.v[k] = (this.v[k] + (this.to[k] - this.p[k]) * .13) * .74; this.p[k] += this.v[k]; }
    if (this.navn === 'slurp') { this.p.w += Math.sin(t * 46) * 1.6; this.p.h += Math.cos(t * 39) * 1.6; }
    if (this.lick >= 0) { this.lick += 1 / 60; if (this.lick > 1.3) { this.lick = -1; this.pose('glad'); } }
    this.draw();
  }
  draw() {
    const { w, h, s, t } = this.p, y = -s * .8, W = w + t * .95, h2 = Math.max(2, h);
    const u = `C${-w * .55} ${-h2 * 1.25 + s * .25} ${w * .55} ${-h2 * 1.25 + s * .25} ${w} ${y}`, l = `C${w * .62} ${h2 * 1.35 + s * .55} ${-w * .62} ${h2 * 1.35 + s * .55} ${-w} ${y}`;
    const inn = `M${-w} ${y}${u}${l}Z`, U = h2 + t * 1.25, D = h2 * 1.35 + t * 1.75 + s * .5;
    const ov = `M${-W} ${y}C${-W * .78} ${-U * .9} ${-W * .36} ${-U * 1.36 + s * .2} 0 ${-U * .9 + s * .2}C${W * .36} ${-U * 1.36 + s * .2} ${W * .78} ${-U * .9} ${W} ${y}`, un = `C${W * .72} ${D} ${-W * .72} ${D} ${-W} ${y}`;
    const q = this.q; q('.ytre').setAttribute('d', ov + un + 'Z'); q('.indre').setAttribute('d', inn); q('#nedi path').setAttribute('d', `M${-w} ${y}${u}L600 300H-600Z`); q('#gap path').setAttribute('d', inn);
    q('.sk').setAttribute('d', `M${W * .06} ${-U * .92 + s * .2}C${W * .36} ${-U * 1.36 + s * .2} ${W * .78} ${-U * .9} ${W} ${y}L${w} ${y}C${W * .66} ${-U * .52 + y * .2} ${W * .4} ${-U * .98 + s * .2} ${W * .06} ${-U * .92 + s * .2}Z`);
    q('.svelg').setAttribute('d', `M${-w * .62} ${h2 * .5}C${-w * .5} ${-h2 * .8} ${w * .5} ${-h2 * .8} ${w * .62} ${h2 * .5}Z`);
    q('.tunge').setAttribute('d', `M${-w * .8} ${h2 * 1.3}C${-w * .6} ${h2 * .1} ${-w * .15} ${h2 * .1} 0 ${h2 * .42}C${w * .15} ${h2 * .1} ${w * .6} ${h2 * .1} ${w * .8} ${h2 * 1.3}Z`); q('.tunge2').setAttribute('d', `M0 ${h2 * .5}V${h2 * 1.1}`);
    q('.tenner').setAttribute('transform', `translate(0 ${-h2 * .62 + s * .3}) scale(${w / 155} ${Math.min(1, h2 / 60)})`);
    q('.lys').setAttribute('d', `M${-W * .66} ${-U * .72 + s * .1}C${-W * .52} ${-U * .95 + s * .1} ${-W * .4} ${-U * 1.03 + s * .15} ${-W * .28} ${-U * .99 + s * .2}`);
    q('.under').setAttribute('d', `M${-w} ${y}C${-w * .62} ${h2 * 1.35 + s * .55} ${w * .62} ${h2 * 1.35 + s * .55} ${w} ${y}L${W} ${y}${un}Z`);
    q('.usk').setAttribute('d', `M${W} ${y}C${W * .72} ${D} ${-W * .5} ${D} ${-W * .84} ${y + (D - y) * .36}C${-W * .4} ${D * .78} ${W * .56} ${D * .8} ${W} ${y}Z`);
    const mid = h2 * 1.01 + s * .28, br = D * .75 + s * .02; q('.lys2').setAttribute('d', `M${-W * .4} ${mid + (br - mid) * .46}C${-W * .28} ${mid + (br - mid) * .66} ${-W * .16} ${mid + (br - mid) * .72} ${-W * .04} ${mid + (br - mid) * .74}`);
    const S = q('.slikk'); if (this.lick >= 0) { const f = this.lick / 1.3; S.style.display = ''; S.setAttribute('transform', `translate(${-w * .55 + w * 1.1 * f} ${mid - 4 - Math.pow(2 * f - 1, 2) * w * .16}) rotate(${26 - 52 * f}) scale(1 ${Math.sin(Math.PI * f)})`); } else S.style.display = 'none';
  }
}
