/* Cartoon cut-outs for Athar: Najma the camel, drawn as inline SVG so it works offline.
   Toons.camel({ mood: 'happy' | 'worried', prop: 'heart' | 'bag' | 'wave', head: true }) */
(function () {
  'use strict';
  var FUR = '#ecc092', FUR_D = '#d9a273', MUZ = '#f6d6b3', INK = '#3a2e2a';

  function camel(o) {
    o = o || {};
    var worried = o.mood === 'worried';
    var vb = o.head ? '120 2 62 58' : '0 0 186 150';
    var s = [];
    if (!o.head) {
      s.push('<ellipse cx="88" cy="142" rx="66" ry="7" fill="' + INK + '" opacity=".08"/>');
      // back legs and tail
      s.push('<rect x="44" y="92" width="13" height="46" rx="6.5" fill="' + FUR_D + '"/><rect x="100" y="92" width="13" height="46" rx="6.5" fill="' + FUR_D + '"/>');
      s.push('<path d="M30 78c-9 4-11 15-4 21" fill="none" stroke="' + FUR_D + '" stroke-width="5" stroke-linecap="round"/>');
      // body, hump and a sadu-striped blanket
      s.push('<ellipse cx="78" cy="84" rx="50" ry="26" fill="' + FUR + '"/><path d="M42 72c4-32 56-38 66-2z" fill="' + FUR + '"/>');
      s.push('<path d="M50 70c6-22 46-26 54-2l-3 12H53z" fill="#f4a3b4"/><path d="M53 74h48" stroke="#fffdf9" stroke-width="3" stroke-dasharray="6 5"/><path d="M54 80h46" stroke="#9bd3b8" stroke-width="3.5"/>');
      // front legs with little hooves
      s.push('<rect x="58" y="94" width="13" height="44" rx="6.5" fill="' + FUR + '"/><rect x="114" y="94" width="13" height="44" rx="6.5" fill="' + FUR + '"/>');
      s.push('<ellipse cx="64.5" cy="137" rx="8" ry="3.5" fill="' + FUR_D + '"/><ellipse cx="120.5" cy="137" rx="8" ry="3.5" fill="' + FUR_D + '"/>');
      // neck
      s.push('<path d="M116 84c11-8 15-28 21-46" fill="none" stroke="' + FUR + '" stroke-width="20" stroke-linecap="round"/>');
    }
    // head
    s.push('<ellipse cx="132" cy="20" rx="5" ry="8" fill="' + FUR_D + '" transform="rotate(-25 132 20)"/>');
    s.push('<ellipse cx="146" cy="34" rx="20" ry="15" fill="' + FUR + '"/><ellipse cx="162" cy="40" rx="12" ry="10.5" fill="' + MUZ + '"/>');
    s.push('<circle cx="148" cy="30" r="4.4" fill="' + INK + '"/><circle cx="149.6" cy="28.4" r="1.5" fill="#fff"/>');
    s.push(worried
      ? '<path d="M142 23.5l10 -2.5" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="163" cy="46" rx="3.2" ry="2.6" fill="' + INK + '"/>'
      : '<path d="M142.5 24q5-3.4 10.5 0" stroke="' + INK + '" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M156 45q7 6 13 0" stroke="' + INK + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>');
    s.push('<circle cx="167" cy="37" r="1.5" fill="' + INK + '"/><ellipse cx="141" cy="40" rx="4.6" ry="3" fill="#f4a3a3" opacity=".8"/>');
    if (o.prop === 'heart') s.push('<path class="float" d="M168 6c-3.5-5-11.5-1.5-8.5 4.5l8.5 8 8.5-8c3-6-5-9.5-8.5-4.5z" fill="#f08aa0"/>');
    if (o.prop === 'bag' && !o.head) {
      s.push('<g class="flutter"><path d="M150 114h24l-3 24h-18z" fill="#fffdf9" stroke="#9ec8de" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M155 114c0-9 14-9 14 0" fill="none" stroke="#9ec8de" stroke-width="2.5"/><path d="M156 124h12" stroke="#cfe7f1" stroke-width="2"/></g>');
    }
    return '<svg class="toon' + (o.head ? ' head' : '') + '" viewBox="' + vb + '" aria-hidden="true">' + s.join('') + '</svg>';
  }

  window.Toons = { camel: camel };
})();
