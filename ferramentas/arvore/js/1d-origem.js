/* Onde cada pessoa nasceu: a bandeira do estado, para quem é do Brasil, ou a do país, para quem veio de fora.
   As bandeiras são desenhadas aqui, e o mesmo desenho sai redondo (a bolinha) ou retangular (a bandeirinha). O brasão complicado vira a forma principal dele.
   Para acrescentar uma: os nomes em LOCAIS, e o desenho em BANDEIRAS, feito para um círculo que vai de -30 a 30. No retângulo o fundo é achatado sozinho. */
const { origemDe, resumoOrigens, bandeira, bandeiraSVG, marcaOrigem, fichaOrigem, legendaOrigem } = (() => {
  /* ---------- o nome dos lugares ---------- */

  /* Código, nome, e depois outros jeitos de escrever. Com asterisco, uma cidade ou região dele. Estado usa a sigla. País usa o código de duas letras,
     ou o de três quando o de duas já é sigla de estado: ES é Espírito Santo, ESP é Espanha. */
  const LOCAIS = {
    br: `AC Acre,Território do Acre|AL Alagoas,*Maceió|AP Amapá,*Macapá|AM Amazonas,Alto Amazonas,São José do Rio Negro,*Manaus|BA Bahia,Baía,Bahia de Todos os Santos,Cidade da Bahia,*Salvador
      |CE Ceará,Siará,Siará Grande,Ceará Grande,*Fortaleza|DF Distrito Federal,*Brasília|ES Espírito Santo|GO Goiás,Goyaz,*Goiânia|MA Maranhão,*São Luís|MT Mato Grosso,Matto Grosso,*Cuiabá|MS Mato Grosso do Sul
      |MG Minas Gerais,Minas Geraes,Minas,*Belo Horizonte,*Ouro Preto|PA Pará,Grão-Pará,Gram-Pará,*Belém,*Belém do Pará|PB Paraíba,Parahyba,Parahyba do Norte,Paraíba do Norte|PR Paraná,*Curitiba
      |PE Pernambuco,*Recife,*Olinda,*Fernando de Noronha|PI Piauí,Piauhy,*Teresina|RJ Rio de Janeiro,Guanabara,Município Neutro,Corte|RN Rio Grande do Norte
      |RS Rio Grande do Sul,São Pedro do Rio Grande do Sul,São Pedro do Rio Grande,Rio Grande de São Pedro,*Porto Alegre|RO Rondônia,Guaporé|RR Roraima|SC Santa Catarina,Santa Catharina,*Florianópolis,*Desterro
      |SP São Paulo|SE Sergipe,Sergipe del Rei,Sergipe del Rey,Sergipe d'El-Rei,*Aracaju|TO Tocantins|BR Brasil,Brazil`,
    fora: `PT Portugal,*Açores,*Ilha da Madeira,*Minho,*Trás-os-Montes,*Alentejo,*Algarve,*Lisboa,*Porto,*Braga,*Coimbra|IT Itália,*Vêneto,*Lombardia,*Trentino,*Calábria,*Sicília,*Toscana,*Piemonte,*Campânia,*Basilicata,*Friuli,*Gênova,*Nápoles
      |ESP Espanha,*Galiza,*Andaluzia,*Catalunha,*Ilhas Canárias|DE Alemanha,Império Alemão,*Prússia,*Pomerânia,*Baviera,*Renânia,*Hunsrück,*Saxônia,*Vestfália|JP Japão,*Okinawa|LB Líbano,*Monte Líbano,*Beirute|SY Síria,*Damasco
      |PL Polônia|UA Ucrânia|RU Rússia,Império Russo|AT Áustria,Áustria-Hungria,Império Austro-Húngaro,*Tirol|CH Suíça|FR França,*Alsácia|NL Holanda,Países Baixos|BE Bélgica
      |GB Inglaterra,Reino Unido,Grã-Bretanha,*Escócia,*País de Gales,*Irlanda do Norte|IE Irlanda|HU Hungria|ROU Romênia|LT Lituânia|GR Grécia|TR Turquia,Império Otomano|ARM Armênia|IL Israel|EG Egito|MAR Marrocos
      |AO Angola,*Benguela,*Luanda|MZ Moçambique|CV Cabo Verde|GW Guiné-Bissau,*Cacheu|ST São Tomé e Príncipe,São Tomé|NG Nigéria|BJ Benim,Benin,Daomé|GH Gana|CD Congo,República Democrática do Congo,Zaire|CG República do Congo
      |CN China,*Macau|KR Coreia do Sul,Coreia|AR Argentina|UY Uruguai,Banda Oriental|PY Paraguai|BO Bolívia|PER Peru|CL Chile|CO Colômbia|VE Venezuela|US Estados Unidos,Estados Unidos da América,EUA`
  };
  const limpa = s => chato(s).replace(/[^a-z]+/g, ' ').trim(), NOMES = new Map(), CHAVES = new Map();
  for (const tipo in LOCAIS) for (const l of LOCAIS[tipo].split('|')) {
    const [, codigo, n] = /^(\S+) ([^]*)$/.exec(l.trim()), t = n.split(','); NOMES.set(codigo, t[0]);
    for (const x of t) CHAVES.set(limpa(x), { tipo, codigo, local: x[0] === '*' ? x.slice(1) : t[0] });
  }
  /* Uma parte do nome de um lugar: "Minas Gerais", "MG", "Província da Bahia", "distrito de Braga" */
  const TITULO = /^(?:(?:antig[oa]|atual|hoje) )*(?:estado|provincia|capitania|distrito|reino|republica|regiao) d[aeo]s? /;
  const parte = s => CHAVES.get(limpa(s)) || CHAVES.get(limpa(s).replace(TITULO, '')) || (/^[A-Z]{2}$/.test(s.trim()) && NOMES.has(s.trim()) ? CHAVES.get(limpa(NOMES.get(s.trim()))) : null);
  /* Um lugar do lugares.json. Vale a última parte da região: em "Santarém, Portugal" não se chega a olhar para Santarém. Só "Brasil" ainda deixa procurar o estado antes dele. */
  function doLugar(l) {
    const ps = String(l.regiao || '').split(/[,;/()]|\s[-\u2013]\s/).filter(x => x.trim()).reverse(); let q = null;
    for (const s of [...ps, l.nome]) { const p = parte(s); if (p) q = p; if (p && p.codigo !== 'BR') break; }
    if (q?.codigo === 'DF' && l.lat < -20) q = CHAVES.get('rio de janeiro'); // até 1960 o Distrito Federal era a cidade do Rio
    if (!q && ps[0] && (l.lat > 6 || l.lat < -34 || l.lon < -75 || l.lon > -28)) { const codigo = limpa(ps[0]).replace(/ /g, '').slice(0, 3).toUpperCase(); if (!NOMES.has(codigo)) NOMES.set(codigo, ps[0].trim()); q = { tipo: 'fora', codigo }; } // país sem desenho
    return q && { ...q, local: l.nome };
  }
  /* Um lugar dentro de uma frase. Só vale nome com letra maiúscula: "Pará" é o estado, "para" não é. */
  const CIDADES = [...LUG.values()].flatMap(l => [l.nome, l.slug.replace(/-/g, ' ')].map(n => [limpa(n), l])).filter(([n]) => n.length > 3).sort((a, b) => b[0].length - a[0].length);
  function naFrase(t) {
    const s = ` ${limpa(t)} `, l = CIDADES.find(([n]) => s.includes(` ${n} `))?.[1], d = l && doLugar(l);
    const ps = (String(t).match(/\p{Lu}[\p{L}'-]+(?: (?:d[aeo]s? |e |del )?\p{Lu}[\p{L}'-]+)*/gu) || []).filter(n => n !== 'Para').map(parte).filter(Boolean), p = ps.filter(x => x.codigo !== 'BR').pop() || ps[0];
    return p && p.codigo !== d?.codigo ? p : d || null;
  }
  const lugarDe = x => !x ? null : LUG.has(x) ? doLugar(LUG.get(x)) : typeof x === 'string' ? parte(x) || naFrase(x) : null;
  const NO = 'AC AP AM CE DF ES MA PA PR PI RJ RN RS TO BR JP LB EG BJ CD UY PY PER CL', NA = 'BA PB IT ESP DE SY PL UA RU AT CH FR NL BE GB IE HU ROU LT GR TR ARM GW NG CG CN KR AR BO CO VE', tem = (l, c) => ` ${l} `.includes(` ${c} `);
  const em = n => { const c = CHAVES.get(limpa(n)), k = c && NOMES.get(c.codigo) === n ? c.codigo : ''; return (k ? tem(NO, k) ? 'no ' : tem(NA, k) ? 'na ' : k === 'US' ? 'nos ' : 'em ' : /^(?:Recife|Porto|Engenho .*|Alentejo|Algarve|Minho)$/.test(n) ? 'no ' : /^(?:Ilha|Fazenda|Capela|Sicília|Prússia|Toscana)/.test(n) ? 'na ' : n === 'Açores' ? 'nos ' : 'em ') + n; };

  /* ---------- o desenho ---------- */

  /* O pedaço de um polígono que cabe na bandeira, já cortado na beira dela. Sem máscara, o traço sai limpo em qualquer tamanho e a imagem salva não perde nada. */
  const f2 = n => Math.round(n * 100) / 100, MEIA = 22.5, ACHATA = MEIA / 30; // a bandeirinha vai de -30 a 30 na largura e de -22,5 a 22,5 na altura
  let reta = false; // qual das duas formas está sendo desenhada
  const QUADRO = [[26, -MEIA, -90], [26, MEIA, 0], [-26, MEIA, 90], [-26, -MEIA, 180]].flatMap(([x, y, g]) => [0, 30, 60, 90].map(k => { const a = (g + k) * Math.PI / 180; return [x + 4 * Math.cos(a), y - 4 * Math.sign(y) + 4 * Math.sin(a)]; })); // os cantos são um pouco redondos
  const traca = (cor, l) => l.length > 2 ? `<path fill="${cor}" d="M${l.map(([x, y]) => `${f2(x)} ${f2(y)}`).join('L')}Z"/>` : '';
  function polReto(cor, q) {
    let l = []; for (let i = 0; i < q.length; i += 2) l.push([q[i], q[i + 1] * ACHATA]);
    QUADRO.forEach(([ax, ay], i) => {
      const [bx, by] = QUADRO[(i + 1) % QUADRO.length], fora = ([x, y]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax); // positivo é do lado de dentro
      l = l.flatMap((p, j) => { const o = l.at(j - 1), a = fora(o), b = fora(p), m = a / (a - b), corte = [o[0] + m * (p[0] - o[0]), o[1] + m * (p[1] - o[1])]; return b >= 0 ? a >= 0 ? [p] : [corte, p] : a >= 0 ? [corte] : []; });
    });
    return traca(cor, l);
  }
  function pol(cor, ...q) {
    if (reta) return polReto(cor, q);
    const R = 30, P = [], L = []; for (let i = 0; i < q.length; i += 2) P.push([q[i], q[i + 1]]);
    const prox = (l, i) => l[(i + 1) % l.length], roda = P.reduce((s, [x, y], i) => { const [a, b] = prox(P, i); return s + x * b - a * y; }, 0) > 0 ? 1 : 0;
    P.forEach(([x, y], i) => {
      const [a, b] = prox(P, i), dx = a - x, dy = b - y, A = dx * dx + dy * dy, B = 2 * (x * dx + y * dy), D = B * B - 4 * A * (x * x + y * y - R * R); if (!A || D <= 0) return;
      const t = Math.max(0, (-B - Math.sqrt(D)) / 2 / A), u = Math.min(1, (-B + Math.sqrt(D)) / 2 / A); if (u - t > 1e-6) L.push([x + t * dx, y + t * dy, x + u * dx, y + u * dy]);
    });
    if (!L.length) return bola(cor, 0, 0, R);
    return `<path fill="${cor}" d="M${f2(L[0][0])} ${f2(L[0][1])}${L.map((l, i) => {
      const n = prox(L, i), ang = ((Math.atan2(n[1], n[0]) - Math.atan2(l[3], l[2])) * (roda ? 1 : -1) + 4 * Math.PI) % (2 * Math.PI);
      return `L${f2(l[2])} ${f2(l[3])}` + (Math.hypot(n[0] - l[2], n[1] - l[3]) < .01 ? '' : `A30 30 0 ${+(ang > Math.PI)} ${roda} ${f2(n[0])} ${f2(n[1])}`);
    }).join('')}Z"/>`;
  }
  const bola = (cor, x, y, r) => reta && r === 30 ? traca(cor, QUADRO) : `<circle cx="${x}" cy="${reta ? f2(y * ACHATA) : y}" r="${r}" fill="${cor}"/>`;
  const forma = (cor, d, mais = '') => `<path fill="${cor}" d="${d}"${mais}/>`;
  const risco = (cor, w, d, mais = '') => `<path fill="none" stroke="${cor}" stroke-width="${w}" d="${d}"${mais}/>`;
  const barra = (cor, w, x, y, a, b) => { const k = w / 2 / Math.hypot(a - x, b - y), i = (b - y) * k, j = (a - x) * k; return pol(cor, x + i, y - j, a + i, b - j, a - i, b + j, x - i, y + j); };
  const chao = cor => bola(cor, 0, 0, reta ? 30 : 29.85); // um fio menor, para não aparecer na borda por baixo das outras cores
  /* Faixas deitadas e em pé: cada uma entra um pouco por baixo da seguinte, para não sobrar fresta entre elas */
  const faixas = (de, cores, pesos = []) => { const l = cores.split(' '), s = l.reduce((a, _, i) => a + (pesos[i] || 1), 0); let k = -30; return l.map((c, i) => { const a = k; k += 60 * (pesos[i] || 1) / s; return de(c, i ? a : -31, k + 1); }).join(''); };
  const deita = (cores, ...pesos) => faixas((c, a, b) => pol(c, -31, a, 31, a, 31, b, -31, b), cores, pesos);
  const empe = (cores, ...pesos) => faixas((c, a, b) => pol(c, a, -31, b, -31, b, 31, a, 31), cores, pesos);
  const canto = (cor, x, y) => pol(cor, -31, -31, x, -31, x, y, -31, y);
  const pontas = (n, x, y, R, r, giro = 0) => Array.from({ length: 2 * n }, (_, i) => { const a = (giro - 90 + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; return `${f2(x + q * Math.cos(a))} ${f2(y + q * Math.sin(a))}`; }).join('L');
  const estrela = (cor, x, y, r, giro) => forma(cor, `M${pontas(5, x, reta ? y * ACHATA : y, r, r * .4, giro)}Z`);
  const sol = (cor, x, y, r, n = 12, miolo = .62) => forma(cor, `M${pontas(n, x, y, r, r * miolo)}Z`) + bola(cor, x, y, r * miolo * 1.05);
  const losango = (cor, a, b) => forma(cor, `M0 ${-b}L${a} 0L0 ${b}L${-a} 0Z`);
  const folhas = (cor, w, a, b) => risco(cor, w, `M${-a} ${-b}Q${-a - 3} ${b * .6} -1 ${b + 2}M${a} ${-b}Q${a + 3} ${b * .6} 1 ${b + 2}`, ' stroke-linecap="round"');
  const escudo = (cor, x, y, w, h) => forma(cor, `M${x - w} ${y - h}H${x + w}V${y + h * .2}Q${x + w} ${y + h * .8} ${x} ${y + h}Q${x - w} ${y + h * .8} ${x - w} ${y + h * .2}Z`);

  const BANDEIRAS = {
    BR: () => bola('#009440', 0, 0, 30) + losango('#ffcb00', 27, 19.5) + bola('#302681', 0, 0, 10.8) + risco('#fff', 2.5, 'M-10.6 -1.6A17.5 17.5 0 0 1 9.7 4.8') + bola('#fff', -4, 4.4, .8) + bola('#fff', .6, 6.6, .8) + bola('#fff', 3.6, 5.2, .7) + bola('#fff', -.4, 3, .6),
    AC: () => chao('#009739') + pol('#fedd00', -31, -31, 31, -31, -31, 31) + estrela('#e4002b', -11, -10.5, 9.5),
    AL: () => empe('#ce1126 #fff #0f69b4') + folhas('#2c9c4b', 2.2, 7, 7) + escudo('#0f69b4', 0, 0, 5.4, 8) + forma('#ce1126', 'M-5.4 -2.6h2v-2h2.4v2h2v-2h2.4v2h2V1.4H-5.4Z') + risco('#fff', 1.1, 'M-4.6 4q1.6 -1.6 3 0t3 0t3 0') + estrela('#9aa3ad', 0, -12.6, 4),
    AP: () => deita('#00247d #009a44 #fedd00', 20, 20, 20) + pol('#009a44', -31, -26, -16, -10, -16, 10, -31, 26) + [['#000', 5.4], ['#fff', 1.9]].map(([c, w]) => barra(c, w, -15, -9.6, 31, -9.6) + barra(c, w, -15, 9.6, 31, 9.6) + risco(c, w, 'M-22.8 -18.2L-15 -9.6H-13M-22.8 18.2L-15 9.6H-13')).join('') + forma('#fff', 'M-12 -5.4L-6.6 0L-12 5.4L-17.4 0Z') + forma('#009a44', 'M-12 -2.6L-9.4 0L-12 2.6L-14.6 0Z'),
    AM: () => deita('#fff #da291c #fff') + canto('#012169', 1, -10) + estrela('#fff', -10.5, -18.4, 6.4) + bola('#fff', -20.4, -14.6, 1.1) + bola('#fff', -2.4, -14.6, 1.1) + bola('#fff', -2.4, -23, 1.1),
    BA: () => deita('#fff #d5202a #fff #d5202a') + canto('#17479e', 1, 0) + forma('#fff', 'M-11.6 -20.6L-3.4 -5.6H-19.8Z'),
    CE: () => bola('#009a44', 0, 0, 30) + losango('#ffd700', 27.4, 21) + bola('#fff', 0, 0, 12) + escudo('#1b8f43', 0, 1.2, 6.2, 7.6) + escudo('#5db6e4', 0, 1, 3.6, 4.8) + forma('#a5682a', 'M-4.6 -7V-10.4h2v1.4h1.6v-1.4h2v1.4h1.6v-1.4h2V-7Z') + forma('#e8b23a', 'M-3.6 2.4Q0 -.6 3.6 2.4Q2.6 5 0 5.8Q-2.6 5 -3.6 2.4Z'),
    DF: () => bola('#fff', 0, 0, 30) + forma('#009b3a', 'M-15 -15H15V15H-15Z') + forma('#fedd00', 'M0 -13.6L4.4 -9.2H2.5V-2.5H9.2V-4.4L13.6 0L9.2 4.4V2.5H2.5V9.2H4.4L0 13.6L-4.4 9.2H-2.5V2.5H-9.2V4.4L-13.6 0L-9.2 -4.4V-2.5H-2.5V-9.2H-4.4Z') + forma('#009b3a', 'M0 -3L3 0L0 3L-3 0Z'),
    ES: () => deita('#3a9ae0 #fff #f29fc5') + risco('#2b86cf', 3, 'M-18.4 4.6Q0 -7.4 18.4 4.6', ' stroke-dasharray="1.9 .9"'),
    GO: () => deita('#009a44 #ffd100 #009a44 #ffd100 #009a44 #ffd100 #009a44 #ffd100') + canto('#1f57a5', 0, 0) + [[-11.8, -11.6], [-18.4, -18], [-5.2, -18], [-18.4, -5.4], [-5.2, -5.4]].map(([x, y]) => estrela('#fff', x, y, 3.7)).join(''),
    MA: () => deita('#d0202e #fff #000 #fff #d0202e #fff #000 #fff #d0202e') + canto('#1f2b7b', 0, 3.33) + estrela('#fff', -11.4, -10.4, 8.6),
    MT: () => bola('#00239c', 0, 0, 30) + losango('#fff', 27.4, 21) + bola('#009a44', 0, 0, 12) + estrela('#ffd100', 0, .6, 11.4),
    MS: () => chao('#fff') + pol('#009c4d', -31, -31, 10, -31, -31, 10) + pol('#2e8fd8', 31, -22, 31, 31, -22, 31) + estrela('#ffd400', 13, 13, 9),
    MG: () => bola('#fff', 0, 0, 30) + forma('#e1261c', 'M0 -13.6L14.4 11.2H-14.4Z') + risco('#1d1d1f', 3, 'M-16.7 4.8L-6 -13.6M6 -13.6L16.7 4.8M-7.6 17H7.6', ' stroke-dasharray="1.8 .9" opacity=".78"'),
    PA: () => chao('#e1261c') + pol('#fff', -31, -31, -11, -31, 31, 11, 31, 31, 11, 31, -31, -11) + estrela('#1f63b8', 0, .6, 10.4),
    PB: () => chao('#e1261c') + pol('#000', -31, -31, -9, -31, -9, 31, -31, 31) + risco('#fff', 2, 'M-5 4.2V-4.2L0 4.2V-4.2M8 -4.2H3.6V4.2H8M3.6 0H7.4M16.2 -2.4Q15.4 -4.2 13.4 -4.2Q10.4 -4.2 10.4 0Q10.4 4.2 13.4 4.2Q16.4 4.2 16.4 .4H13.8M22 -4.2Q25.2 -4.2 25.2 0Q25.2 4.2 22 4.2Q18.8 4.2 18.8 0Q18.8 -4.2 22 -4.2Z', ' stroke-linejoin="bevel"'),
    PR: () => chao('#009a44') + pol('#fff', -31, -31, -14, -31, 31, 5, 31, 31, 14, 31, -31, -5) + folhas('#009a44', 2.8, 13.6, 7) + bola('#21409a', 0, -1, 10.6) + risco('#fff', 2.8, 'M-10.4 -2.4Q0 -7 10.3 .6') + [[-5, 3], [0, 6], [4.8, 4.2], [0, 2]].map(([x, y]) => bola('#fff', x, y, .9)).join(''),
    PE: () => chao('#fff') + pol('#1f4e9e', -31, -31, 31, -31, 31, 5, -31, 5) + [['#e1261c', 21.4], ['#ffd100', 18.6], ['#009a44', 15.8]].map(([c, r]) => risco(c, 2.9, `M${-r} 5A${r} ${r} 0 0 1 ${r} 5`)).join('') + sol('#ffd100', 0, -1.4, 6.4) + estrela('#ffd100', 0, -23, 3.8) + forma('#e1261c', `M-1.5 9.4H1.5V13.4H5.6V16.4H1.5V${reta ? MEIA : 25}H-1.5V16.4H-5.6V13.4H-1.5Z`),
    PI: () => deita('#009a44 #ffd100 #009a44 #ffd100 #009a44 #ffd100 #009a44 #ffd100 #009a44') + canto('#1a2f8f', 0, 3.33) + estrela('#fff', -11.4, -10.4, 9.4),
    RJ: () => chao('#fff') + pol('#41a5e1', 0, -31, 31, -31, 31, 0, 0, 0) + pol('#41a5e1', -31, 0, 0, 0, 0, 31, -31, 31) + folhas('#2f7d3b', 2.2, 11.6, 9) + forma('#c9a227', 'M0 -13A9.6 12.4 0 0 1 0 11.8A9.6 12.4 0 0 1 0 -13Z') + forma('#2e9e58', 'M0 -11.2A8 10.6 0 0 1 0 10A8 10.6 0 0 1 0 -11.2Z') + forma('#a8323e', 'M-7.7 -2.4Q-6.6 -10.4 0 -11.2Q6.6 -10.4 7.7 -2.4Z') + forma('#fff', 'M0 1.6L-1.8 -.6Q-5 -1.6 -7 -5.4Q-3.4 -5.2 -1.4 -4L0 -7L1.4 -4Q3.4 -5.2 7 -5.4Q5 -1.6 1.8 -.6Z') + bola('#fff', 0, 5, 3.2) + bola('#41a5e1', 0, 5, 1.8) + estrela('#aab2bb', 0, -18, 4.4),
    RN: () => deita('#1a9b45 #fff') + escudo('#ffd400', 0, 0, 13, 15) + escudo('#58b7e6', 0, -.6, 7, 9.6) + forma('#1a9b45', 'M-7 3H7Q6 7 0 9Q-6 7 -7 3Z') + forma('#fff', 'M-.6 -6.6V2H-5Q-3.4 -3 -.6 -6.6ZM.8 -4.6Q3.6 -1.4 4 2H.8Z') + risco('#1a9b45', 2.4, 'M-10 10V-8M10 10V-8M-12.4 -8.6Q-10 -11 -7.6 -8.6M7.6 -8.6Q10 -11 12.4 -8.6'),
    RS: () => chao('#d5202a') + pol('#009a44', -31, -31, 31, -31, 31, -24, -31, 1) + pol('#ffd900', 31, -1, 31, 31, -31, 31, -31, 24) + bola('#fff', 0, 0, 10.6) + folhas('#009a44', 2.2, 5.6, 3.6) + escudo('#d5202a', 0, -.6, 3.4, 4.8) + bola('#ffd900', 0, -.6, 1.7) + forma('#d5202a', 'M-2 -6Q0 -9.6 2 -6Z'),
    RO: () => deita('#0b2a8a #ffd900') + pol('#009a44', 0, 0, 31, 24, 31, 31, -31, 31, -31, 24) + estrela('#fff', 0, -6.4, 12.4),
    RR: () => chao('#fff') + pol('#4ba6f0', -31, -31, 24, -31, -31, -2) + pol('#1f8a2c', 31, 1, 31, 31, -31, 31, -31, 30) + pol('#d5202a', -31, 17.6, 31, 17.6, 31, 20.8, -31, 20.8) + estrela('#f6c33c', 0, 0, 16),
    SC: () => deita('#e1261c #fff #e1261c') + losango('#a5cf4c', 27.4, 20.4) + folhas('#2f7d3b', 2.4, 8.4, 6) + estrela('#fff', 0, -1, 11.4) + bola('#8a5a2b', 0, -.8, 3.2) + forma('#e1261c', 'M0 8.4Q-6 4.8 -7.4 9.2Q-5 12.6 0 9.6Q5 12.6 7.4 9.2Q6 4.8 0 8.4Z'),
    SP: () => deita('#000 #fff #000 #fff #000 #fff #000 #fff #000') + canto('#e1261c', 0, 3.33) + bola('#fff', -11.4, -10.6, 7.8) + forma('#1f3f94', 'M-12.6 -16.4L-10.4 -15.6L-5.6 -12.4L-6.6 -9.4L-9.4 -7.8L-11.2 -5L-12.2 -6.6L-12.6 -9L-15 -9.8L-16.8 -12L-14.6 -13.4Z') + [[-21, -17.6], [-3, -20], [-3, -.6], [-21.4, -1.4]].map(([x, y]) => estrela('#ffd400', x, y, 2.7)).join(''),
    SE: () => deita('#009a44 #ffd100 #009a44 #ffd100') + canto('#1f2f86', 1, 0) + estrela('#fff', -11.4, -11.4, 5.8) + [[-20, -18.4], [-3.4, -20], [-21, -4.4], [-3.4, -4.4]].map(([x, y]) => estrela('#fff', x, y, 2.9)).join(''),
    TO: () => chao('#fff') + pol('#1f4fa8', -31, -31, 12, -31, -31, 12) + pol('#f6c533', 31, -12, 31, 31, -12, 31) + sol('#f6c533', 0, 0, 13, 16, .52),

    PT: () => empe('#046a38 #da291c', 24, 36) + bola('#ffe000', -6, 0, 11.4) + risco('#046a38', 1.2, 'M-16 -3.4Q-6 3 4 -3.4M-16 4.4Q-6 -2 4 4.4M-6 -10.4V10.4') + escudo('#da291c', -6, 0, 6.4, 8) + escudo('#fff', -6, -.2, 3.9, 5.2) + forma('#002b7f', 'M-7.1 -4h2.2v2.2h-2.2zM-7.1 -1.2h2.2v2.2h-2.2zM-9.4 -1.2h1.7v2.2h-1.7zM-4.3 -1.2h1.7v2.2h-1.7zM-7.1 1.6h2.2v2h-2.2z'),
    IT: () => empe('#008c45 #f4f5f0 #cd212a'),
    ESP: () => deita('#c60b1e #ffc400 #c60b1e', 1, 2, 1) + escudo('#c60b1e', -9, 1.6, 5.4, 7) + forma('#fff', 'M-9 -5.4H-3.6V1.6H-9ZM-14.4 1.6H-9V8.6Q-13.4 7.2 -14.4 3Z', ' opacity=".9"') + forma('#c60b1e', 'M-13 -7V-10.4L-11 -9L-9 -11.4L-7 -9L-5 -10.4V-7Z') + risco('#8b99a8', 1.8, 'M-17.4 -5V8.4M-.6 -5V8.4'),
    DE: () => deita('#000 #dd0000 #ffce00'),
    JP: () => bola('#fff', 0, 0, 30) + bola('#bc002d', 0, 0, 14.4),
    LB: () => deita('#ed1c24 #fff #ed1c24', 1, 2, 1) + forma('#00a651', 'M0 -13.6Q2 -10.6 6.2 -9.4L2.6 -8.4Q5.6 -5.6 10.4 -4.6L4.4 -3.4Q8 -.4 13.6 .6L6 1.8Q9.4 4.4 14.6 5.6Q8 7.2 1.8 6.6L2.6 12H-2.6L-1.8 6.6Q-8 7.2 -14.6 5.6Q-9.4 4.4 -6 1.8L-13.6 .6Q-8 -.4 -4.4 -3.4L-10.4 -4.6Q-5.6 -5.6 -2.6 -8.4L-6.2 -9.4Q-2 -10.6 0 -13.6Z'),
    SY: () => deita('#007a3d #fff #000') + [-16, 0, 16].map(x => estrela('#ce1126', x, .6, 6.8)).join(''),
    PL: () => deita('#fff #dc143c'),
    UA: () => deita('#0057b8 #ffd700'),
    RU: () => deita('#fff #0039a6 #d52b1e'),
    AT: () => deita('#c8102e #fff #c8102e'),
    CH: () => bola('#da291c', 0, 0, 30) + forma('#fff', 'M-5 -17H5V-5H17V5H5V17H-5V5H-17V-5H-5Z'),
    FR: () => empe('#002654 #fff #ce1126'),
    NL: () => deita('#ae1c28 #fff #21468b'),
    BE: () => empe('#000 #fdda24 #ef3340'),
    GB: () => chao('#012169') + barra('#fff', 11, -31, -31, 31, 31) + barra('#fff', 11, 31, -31, -31, 31) + [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = b * 1.5, y = -a * 1.5; return barra('#c8102e', 3.4, x, y, a * 31 + x, b * 31 + y); }).join('') + barra('#fff', 17, 0, -31, 0, 31) + barra('#fff', 17, -31, 0, 31, 0) + barra('#c8102e', 10, 0, -31, 0, 31) + barra('#c8102e', 10, -31, 0, 31, 0),
    IE: () => empe('#169b62 #fff #ff883e'),
    HU: () => deita('#ce2939 #fff #477050'),
    ROU: () => empe('#002b7f #fcd116 #ce1126'),
    LT: () => deita('#fdb913 #006a44 #c1272d'),
    GR: () => deita('#0d5eaf #fff #0d5eaf #fff #0d5eaf #fff #0d5eaf #fff #0d5eaf') + canto('#0d5eaf', 3.33, 3.33) + barra('#fff', 6.67, -13.33, -31, -13.33, 3.33) + barra('#fff', 6.67, -31, -13.33, 3.33, -13.33),
    TR: () => bola('#e30a17', 0, 0, 30) + bola('#fff', -5, 0, 13.4) + bola('#e30a17', -1.6, 0, 10.7) + estrela('#fff', 11.4, 0, 6.8, -90),
    ARM: () => deita('#d90012 #0033a0 #f2a800'),
    IL: () => chao('#fff') + pol('#0038b8', -31, -21, 31, -21, 31, -14.6, -31, -14.6) + pol('#0038b8', -31, 14.6, 31, 14.6, 31, 21, -31, 21) + risco('#0038b8', 2.2, 'M0 -10.4L9 5.2H-9ZM0 10.4L-9 -5.2H9Z'),
    EG: () => deita('#ce1126 #fff #000') + forma('#c09300', 'M-.4 -9.4Q2 -9.6 2 -6.8L2.6 -5Q5 -7.4 8.6 -7.2Q7 -4.6 7.4 -.6Q7 3.4 4.6 4.4L3.2 2.6L3 5.6L5.2 8.6H-5.2L-3 5.6L-3.2 2.6L-4.6 4.4Q-7 3.4 -7.4 -.6Q-7 -4.6 -8.6 -7.2Q-5 -7.4 -2.6 -5L-1.8 -6.8L-3.2 -7.4Z'),
    MAR: () => bola('#c1272d', 0, 0, 30) + risco('#006233', 2.8, 'M0 -13.4L7.9 10.8L-12.7 -4.1H12.7L-7.9 10.8Z', ' stroke-linejoin="round"'),
    AO: () => deita('#cc092f #000') + risco('#ffcb00', 3.2, 'M1 -14A13 13 0 0 1 8 9.6') + risco('#ffcb00', 2.4, 'M2.4 -16.2A15.4 15.4 0 0 1 9.4 12', ' stroke-dasharray="2.2 2.4"') + forma('#ffcb00', 'M-14 1.6Q-4 2.2 5.4 8.6L13.4 14.6L11.4 17L3 11.6Q-6 5.6 -14 1.6Z') + estrela('#ffcb00', -4.6, -6.4, 6),
    MZ: () => deita('#00866e #fff #000 #fff #ffd100', 17, 2.6, 20.8, 2.6, 17) + pol('#d21034', -31, -31, 0, 0, -31, 31) + estrela('#ffd100', -16.4, 0, 9) + risco('#000', 1.8, 'M-20.6 3.8L-12 -3.4M-20 -2.6L-12.6 4') + forma('#fff', 'M-19 .8H-13.8V3.4H-19Z'),
    CV: () => chao('#003893') + pol('#fff', -31, 3, 31, 3, 31, 16.8, -31, 16.8) + pol('#cf2027', -31, 7.6, 31, 7.6, 31, 12.2, -31, 12.2) + Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * Math.PI / 180; return estrela('#f7d116', f2(-7 + 12.4 * Math.cos(a)), f2(9.9 + 12.4 * Math.sin(a)), 2.5); }).join(''),
    GW: () => chao('#009e49') + pol('#fcd116', -31, -31, 31, -31, 31, 0, -31, 0) + pol('#ce1126', -31, -31, -8, -31, -8, 31, -31, 31) + estrela('#000', -17.6, .6, 8),
    ST: () => deita('#12ad2b #ffce00 #12ad2b', 2, 3, 2) + pol('#d21034', -31, -31, -9, 0, -31, 31) + estrela('#000', 1.6, .6, 6.8) + estrela('#000', 17.6, .6, 6.8),
    NG: () => empe('#008751 #fff #008751'),
    BJ: () => chao('#e8112d') + pol('#fcd116', -31, -31, 31, -31, 31, 0, -31, 0) + pol('#008751', -31, -31, -8, -31, -8, 31, -31, 31),
    GH: () => deita('#ce1126 #fcd116 #006b3f') + estrela('#000', 0, .8, 10.4),
    CD: () => chao('#007fff') + barra('#f7d618', 17, -31, 31, 31, -31) + barra('#ce1021', 10.6, -31, 31, 31, -31) + estrela('#f7d618', -14, -13.4, 8),
    CG: () => chao('#009543') + pol('#dc241f', 31, -31, 31, 31, -31, 31) + barra('#fbde4a', 19, -31, 31, 31, -31),
    CN: () => bola('#ee1c25', 0, 0, 30) + estrela('#ffde00', -10, -7, 10.4) + [[5.6, -17.6, 23], [11.4, -10.4, 45], [11.4, -1.4, 70], [5.6, 5.6, 20]].map(([x, y, g]) => estrela('#ffde00', x, y, 3.6, g)).join(''),
    KR: () => bola('#fff', 0, 0, 30) + `<g transform="rotate(33.7)">${bola('#0047a0', 0, 0, 11)}${forma('#cd2e3a', 'M-11 0A11 11 0 0 1 11 0A5.5 5.5 0 0 0 0 0A5.5 5.5 0 0 1 -11 0Z')}</g>` + [[-146.3, 7], [-33.7, 2], [146.3, 5], [33.7, 0]].map(([g, m]) => risco('#000', 2, [17.4, 20.6, 23.8].map((x, i) => (g === 146.3 || g === -33.7 ? i !== 1 && g === 146.3 || i === 1 && g === -33.7 : m === 7) ? `M${x} -5V5` : `M${x} -5V-.6M${x} .6V5`).join(''), ` transform="rotate(${g})"`)).join(''),
    AR: () => deita('#74acdf #fff #74acdf') + sol('#f6b40e', 0, 0, 8.4, 16, .56),
    UY: () => deita('#fff #0038a8 #fff #0038a8 #fff #0038a8 #fff #0038a8 #fff') + canto('#fff', 1, 3.33) + sol('#fcd116', -11.4, -10, 10.4, 16, .54),
    PY: () => deita('#d52b1e #fff #0038a8') + bola('#2e8b45', 0, 0, 7.8) + bola('#fff', 0, 0, 5.8) + estrela('#f2c319', 0, .3, 4.8),
    BO: () => deita('#d52b1e #f9e300 #007934'),
    PER: () => empe('#d91023 #fff #d91023'),
    CL: () => deita('#fff #d52b1e') + canto('#0039a6', -2, 0) + estrela('#fff', -13.6, -11, 8),
    CO: () => deita('#fcd116 #003893 #ce1126', 2, 1, 1),
    VE: () => deita('#ffcc00 #00247d #cf142b') + Array.from({ length: 8 }, (_, i) => { const a = (195 + i * 21.4) * Math.PI / 180; return estrela('#fff', f2(17 * Math.cos(a)), f2(10 + 17 * Math.sin(a)), 2.7); }).join(''),
    US: () => deita('#b22234 #fff #b22234 #fff #b22234 #fff #b22234 #fff #b22234') + canto('#3c3b6e', 1, 3.33) + [-21, -14.4, -7.8, -1.2].map((x, i) => [-22, -15.4, -8.8, -2.2].map((y, j) => Math.hypot(x, y) < 28 && x < 0 ? bola('#fff', x - .6, y, 1.6) : '').join('')).join('')
  };

  /* ---------- as provas ----------
     Vale a primeira que responder, e só as três primeiras são certas, se ninguém escreveu a dúvida junto:
     1. origem escrita à mão na ficha: "origem": "Portugal", ou { "lugar": "Vicenza, Itália", "provavel": true, "porque": "..." }
     2. o lugar do nascimento (com "pais" em "nasc", vale o país escrito ali: a Pomerânia, hoje, é na Polônia)   3. o lugar que aparece no texto do nascimento ou na nota ("Nasceu em Campinas")   4. o lugar do batismo ou do registro
     5. nascimento ou batismo de irmãos dos mesmos pais   6. casamento, morada e outros fatos da pessoa   7. nascimento dos filhos
     Quando os sinais brigam, ou quando a pessoa pode ter vindo de fora, fica sem resposta. Quem está vivo não entra, nem como prova de outro. */
  const DUVIDA = /prov[áa]ve|talvez|poss[íi]ve|pode ser|deve ser|deve ter|\?/i, TALVEZ = /(?:provavel|talvez|possivel|parece|pode ter|deve ter)[^,;.\d]*$/, CHEGOU = /lista de chegada|desembarca|imigra|naturaliza|chega (?:ao Brasil|de navio)/i, PADRE = /padre|c[ôo]nego|frei|vig[áa]rio|bispo|monsenhor/i;
  const IMIGRANTES = 'SP PR SC RS ES RJ DF'; // de 1870 em diante, um filho nascido ali não diz que o pai também nasceu
  const O = '(?:(?:[oa]s? )?(?:primeir[oa] |segund[oa] )?(?:filh[oa]s? |menin[oa] )?)', NM = '(\\p{Lu}\\p{L}+(?: (?:d[aeo]s? )?\\p{Lu}\\p{L}+)*)';
  const DO_FILHO = new RegExp(`^(Batizam?|Registram?|Nasce) ${O}${NM}`, 'u'), NO_TITULO = new RegExp(`^(?:Batismo|Registro|Nascimento) d[aeo] ${NM}`, 'u');
  /* A frase põe o lugar em dúvida? A palavra depois do nome é do lugar; antes dele é da data, a não ser em "provavelmente em Ouro Preto" */
  const naDuvida = (t, l) => { const c = chato(t), i = c.indexOf(chato(l.local).split(' ')[0]); return i >= 0 && (DUVIDA.test(t.slice(i)) || TALVEZ.test(c.slice(0, i))); };
  const anoEm = t => +(/\d{4}/.exec(t || '')?.[0] || 0) || null;
  const anoNasc = no => no.nasc?.ano || (/^(?:morr|cas|cit|viv|tinha|vi[úu]v|já|maior)/i.test(no.anos || '') ? null : anoEm(no.anos));
  const morto = id => { const no = id && noDe(id); return no && !no.vivo ? no : null; }, mortos = ids => ids.map(morto).filter(Boolean);
  const inicio = s => limpa(s).split(' ')[0].replace(/th/g, 't').replace(/ph/g, 'f'); // Thereza e Tereza são o mesmo nome

  /* A frase de cada prova, com ou sem alguém na frente: "nasceu em Campinas", "foi batizada em Campinas" */
  function diz(e, no) {
    const a = no?.sexo === 'F' ? 'a' : 'o', onde = em(e.l.local), ano = e.ano ? ` em ${e.ano}` : '';
    return { nasceu: `nasceu ${onde}`, duvida: `deve ter nascido ${onde}`, batismo: `foi batizad${a} ${onde}`, registro: `foi registrad${a} ${onde}`, era: `era ${onde.replace(/^em /, 'de ').replace(/^n/, 'd')}`,
      casou: `casou ${onde}${ano}`, morava: `morava ${onde}${ano}`, estava: `já estava ${onde}${ano}` }[e.como];
  }
  const parente = (no, m, f) => {
    const p = no.nome.replace(/["\u201c\u201d][^"\u201c\u201d]*["\u201c\u201d]/g, '').split(',')[0].split(/\s+/).filter(Boolean), F = no.sexo === 'F', rot = F ? f : m;
    if (/^(?:Uma?|Outr[oa]s?|Sem|Filh[oa]s?)$/.test(p[0])) return `${F ? 'uma' : 'um'} ${rot}`;
    return `${F ? 'a' : 'o'} ${rot} ${p[0]}${/^(?:Maria|José|João|Anna?|Ant[oô]ni[oa]|Joanna|Manoel|Francisc[oa])$/.test(p[0]) && p[1] && !/^d[aeo]s?$/.test(p[1]) ? ' ' + p[1] : ''}`;
  };
  const resposta = (e, provavel, porque) => ({ tipo: e.l.tipo, codigo: e.l.codigo, nome: NOMES.get(e.l.codigo), provavel, porque: provavel ? 'Provável: ' + porque : maiuscula(porque) });

  /* Lê a árvore uma vez só: onde cada um nasceu ou foi batizado, por onde passou, e os filhos que só aparecem no registro dos pais */
  let lido = null; const memo = new Map(), memoD = new Map();
  function le() {
    if (lido) return lido;
    const nasceu = new Map(), passou = new Map(), esteve = new Map(), soltos = new Map(), chegou = new Set(), porNome = new Map(), LIMITE = new Date().getFullYear() - 110;
    const poe = (m, k, e) => { if (e.l) (m.get(k) || m.set(k, []).get(k)).push(e); };
    const doFilho = (pai, nm, e) => { // de quem é o batismo que está na ficha do pai ou da mãe
      const longe = n => Math.abs((anoNasc(n) || e.ano || 0) - (e.ano || 0)), n = filhosDe(pai).map(noDe).filter(n => n && inicio(n.nome) === inicio(nm)).sort((a, b) => longe(a) - longe(b))[0];
      if (n) { if (!n.vivo && longe(n) < 12) poe(nasceu, n.id, e); } else if (e.ano && e.ano <= LIMITE) poe(soltos, pai, { ...e, nm });
    };
    for (const no of GENTE.values()) {
      if (no.mesmo) continue; const x = fichaDe(no.id), id = no.id, nm = limpa(no.nome); porNome.set(nm, porNome.has(nm) ? null : id); if (no.vivo) continue; // nome repetido não serve para achar ninguém
      for (const t of x.fatos || []) {
        const s = t.texto, l = lugarDe(t.lugar), e = { l, ano: t.ano }, m = DO_FILHO.exec(s); if (CHEGOU.test(s)) chegou.add(id); if (!l) continue; if (!/^(?:É citad|No casamento)/.test(s)) poe(esteve, id, e);
        if (m) { if (!PADRE.test(x.titulo)) doFilho(id, m[2], { ...e, como: m[1][0] === 'B' ? 'batismo' : m[1][0] === 'R' ? 'registro' : 'nasceu' }); }
        else if (/^Nasce\b/.test(s)) { if (!/^Nasce (?:[oa]s? )?\p{Ll}*\s?filh/u.test(s)) poe(nasceu, id, { ...e, como: 'nasceu', certo: true }); }
        else if (/^É batizad/.test(s)) poe(+(/com (\d+) anos/.exec(s)?.[1] || 0) > 9 ? passou : nasceu, id, { ...e, como: +(/com (\d+) anos/.exec(s)?.[1] || 0) > 9 ? 'estava' : 'batismo' }); // batismo de gente grande não diz onde nasceu
        else if (/^(?:Viúv[oa], c|C)asa(?:-se)? (?:com|na|no|em|de novo|outra vez)\b/.test(s)) {
          poe(passou, id, { ...e, como: 'casou' }); const par = /\bcom (\p{Lu}\p{L}+)/u.exec(s)?.[1];
          for (const u of unioesDe(id)) if (par && morto(u.par) && inicio(noDe(u.par).nome) === inicio(par)) poe(passou, u.par, { ...e, como: 'casou' });
        } else if (/^(?:Já )?(?:mora|vive|reside|tem (?:a )?casa)\b/i.test(s)) poe(passou, id, { ...e, como: 'morava' });
        else if (/^(?:É (?:padrinho|madrinha|testemunha|nomead|juiz|conselheir)|Toma posse|Trabalha|Assina)/.test(s)) poe(passou, id, { ...e, como: 'estava' });
      }
      for (const u of unioesDe(id)) if (u.texto ? /^\s*(?:cas|em |\d)/i.test(u.texto) : u.lugar) poe(passou, id, { l: lugarDe(u.lugar) || naFrase(u.texto), ano: u.ano, como: 'casou' });
      for (const m of String(no.nota || x.nota || '').matchAll(/(?:^|[.;] )(nasceu|(?:foi )?batizad[oa]|(?:foi )?registrad[oa]|era|natural|casou) ([^.;]*)/gi)) {
        const v = m[1].toLowerCase(), l = naFrase(m[2].split(/,? e (?=\p{Ll}+(?:ou|eu|iu|oi)\b)|, (?=filh|quando|segundo)|,? com /u)[0]); if (v === 'casou') { poe(passou, id, { l, ano: anoEm(m[2]), como: v }); continue; }
        poe(nasceu, id, { l, ano: anoNasc(no), certo: !!l && /^(?:nasceu|natural)$/.test(v) && !naDuvida(m[2], l), como: v === 'nasceu' ? v : /batiz/.test(v) ? 'batismo' : /regist/.test(v) ? 'registro' : 'era' });
      }
    }
    for (const d of DOCS.values()) {
      const l = lugarDe(d.lugar), como = /batis/i.test(d.tipo) ? 'batismo' : /nascim/i.test(d.tipo) ? 'registro' : /casam/i.test(d.tipo) ? 'casou' : '', nm = NO_TITULO.exec(d.titulo)?.[1], e = { l, ano: d.ano, como }; if (!l || !como) continue;
      for (const { pos, nome: n, papel = '' } of d.papeis || []) {
        const id = pos ? 'p' + pos : porNome.get(limpa(n)); if (!id || !morto(id)) continue;
        if (como === 'casou') { if (/^(?:[oa] )?(?:noiv|espos)[oa]\b/i.test(papel)) poe(passou, id, e); }
        else if (/^(?:[oa] )?(?:batizad|registrad|nascid|criança|recém)/i.test(papel)) { if (!/\d\d anos/.test(d.titulo + papel)) poe(nasceu, id, e); }
        else if (nm && /^(?:[oa] )?(?:pai|mãe)\b/i.test(papel)) doFilho(id, nm, e);
      }
    }
    return lido = { nasceu, passou, esteve, soltos, chegou };
  }

  /* Provas 1 a 4: o que se sabe da própria pessoa. Devolve { l, ano, como, certo, porque } */
  function direta(id) {
    if (memoD.has(id)) return memoD.get(id);
    const no = morto(id), acha = () => {
      const x = fichaDe(id), n = no.nasc || {}, t = String(n.texto || ''), ano = anoNasc(no), h = typeof x.origem === 'string' ? { lugar: x.origem } : x.origem;
      if (h) { const s = String(h.lugar || ''), l = lugarDe(s) || lugarDe(s.replace(/\(.*?\)|\?/g, '').trim()), certo = !h.provavel && !DUVIDA.test(s); if (l) return { l, ano, certo, como: certo ? 'nasceu' : 'duvida', porque: h.porque || `a família anotou ${l.local}` }; }
      const dito = n.pais ? lugarDe(String(n.pais)) : null, manda = x => dito && dito.codigo !== x?.codigo && [dito, x].some(y => y?.tipo === 'fora') ? dito : x;
      const l = manda(lugarDe(n.lugar)), bat = /^\s*(?:foi )?batizad/i.test(t);
      if (l) { const certo = l === dito ? !DUVIDA.test(t) && !TALVEZ.test(chato(t)) : !naDuvida(t, l); return { l, ano, certo: certo && !bat, como: bat ? 'batismo' : certo ? 'nasceu' : 'duvida', porque: certo ? '' : `o nascimento ${em(l.local)} está anotado com dúvida` }; }
      const l3 = naFrase(t.split(/,? (?:segundo|conforme|pel[oa]|digitad|de acordo)\b/)[0]), ordem = { nasceu: 0, era: 1, batismo: 2, registro: 3 }, e = [...(le().nasceu.get(id) || [])].sort((a, b) => ordem[a.como] - ordem[b.como])[0];
      if (l3 && !e?.certo) { const certo = !bat && !naDuvida(t, l3); return { l: l3, ano, certo, como: bat ? 'batismo' : certo ? 'nasceu' : 'duvida', porque: bat || certo ? '' : `o nascimento ${em(l3.local)} está anotado com dúvida` }; }
      return e ? { ...e, ano: ano || e.ano, porque: e.como === 'nasceu' && !e.certo ? `a ficha diz que nasceu ${em(e.l.local)}` : '' } : null;
    };
    const r = no ? acha() : null; memoD.set(id, r); return r;
  }
  const deFora = id => direta(id)?.l.tipo === 'fora' || le().chegou.has(id);
  const irmaosCheios = id => mortos(irmaosDo(id).filter(x => !x.meio).map(x => x.id)).filter(n => n.nivel !== 'pista');
  const paisBons = id => paisDe(id).filter(p => noDe(p)?.nivel !== 'pista');
  /* Os pais já estavam no Brasil quando a pessoa nasceu? Casar aqui basta. */
  const paisAqui = no => paisBons(no.id).some(p => (le().passou.get(p) || []).some(e => e.como === 'casou' && e.l.tipo === 'br') || (le().esteve.get(p) || []).some(e => e.l.tipo === 'br' && e.ano && e.ano <= (anoNasc(no) || 0)));
  const paisDeFora = no => paisBons(no.id).some(deFora) && !paisAqui(no);
  /* Há sinal de que a pessoa veio de outro país? Conta a família e quem casou com ela. Até 1870 quem vinha de Portugal era quase sempre homem, e casava com moça daqui. */
  const podeSerDeFora = (no, ano) => deFora(no.id) || paisDeFora(no) || (irmaosCheios(no.id).some(n => deFora(n.id)) && !paisAqui(no))
    || unioesDe(no.id).some(u => u.par && morto(u.par) && deFora(u.par) && !paisAqui(no) && !(no.sexo === 'F' && ano && ano < 1870 && direta(u.par)?.l.codigo === 'PT'));

  /* Prova 5. Cada prova devolve a resposta, null quando não há sinal, ou false quando há e eles brigam */
  function pelosIrmaos(no) {
    const l = irmaosCheios(no.id).flatMap(n => { const e = direta(n.id); return e ? [{ ...e, ano: anoNasc(n) || e.ano, diz: `${parente(n, 'irmão', 'irmã')} ${diz(e, n)}` }] : []; }), pais = paisBons(no.id), [a, b] = pais.map(p => le().soltos.get(p) || []);
    if (!l.length && a && b) for (const s of a) if (b.some(q => q.nm === s.nm && q.ano === s.ano)) l.push({ ...s, diz: `os pais ${s.como === 'batismo' ? 'batizaram' : 'registraram'} ${s.nm} ${em(s.l.local)}` });
    if (!l.length) return null;
    const meu = anoNasc(no), longe = x => meu && x.ano ? Math.abs(x.ano - meu) : 50, mesmo = (x, y) => x.l.codigo === y.l.codigo; let k = l.sort((p, q) => !!q.certo - !!p.certo || longe(p) - longe(q))[0];
    if (!l.every(x => mesmo(x, k))) { // a família mudou de lugar: só vale para quem nasceu entre dois irmãos do mesmo lugar
      const t = l.filter(x => meu && x.ano).sort((p, q) => longe(p) - longe(q)), antes = t.find(x => x.ano <= meu), depois = t.find(x => x.ano >= meu);
      if (antes && depois && mesmo(antes, depois)) k = antes;
      else return l.every(x => x.l.tipo === 'br') && !paisDeFora(no) ? resposta({ l: { tipo: 'br', codigo: 'BR' } }, true, 'os irmãos nasceram em estados diferentes') : false;
    }
    const anos = l.filter(x => mesmo(x, k) && x.ano).map(x => x.ano), sabe = meu && anos.length, aqui = pais.flatMap(p => (le().esteve.get(p) || []).filter(e => e.l.tipo === 'br')), desde = Math.min(...aqui.map(e => e.ano || 0));
    if (k.l.tipo === 'br' ? paisDeFora(no) && !(sabe && meu >= Math.min(...anos)) : (aqui.length || pais.some(p => le().chegou.has(p))) && !(sabe && meu <= Math.max(...anos)) && !(meu && meu < desde)) return false; // pode ter nascido do outro lado da viagem dos pais
    return resposta(k, true, k.diz);
  }
  const fatoDe = id => [...(le().passou.get(id) || [])].sort((a, b) => (a.como === 'estava') - (b.como === 'estava') || (a.ano || 9999) - (b.ano || 9999))[0];
  /* Prova 6 */
  function pelosFatos(no) {
    const e = fatoDe(no.id); if (!e) return null; const q = dosFilhos(no)[0];
    if (e.l.tipo === 'br' && (podeSerDeFora(no, e.ano) || mortos(filhosDe(no.id)).some(n => direta(n.id)?.l.tipo === 'fora'))) return false;
    const casa = [...paisBons(no.id).flatMap(p => (le().esteve.get(p) || []).map(x => x.l)), ...mortos(irmaosDo(no.id).map(x => x.id)).map(n => direta(n.id)?.l)].filter(x => x?.tipo === 'br');
    if (e.l.tipo === 'br' && casa.length && !casa.some(x => x.codigo === e.l.codigo)) return false; // casou num estado, mas a família toda aparece em outro
    const antes = q?.ano && e.ano && q.ano < e.ano, outro = antes && q.l.codigo !== e.l.codigo; // antes desse fato, já tinha filho: em outro lugar, ou ali mesmo, e aí o filho é a prova mais antiga
    return outro ? pelosFilhos(no) : resposta(e, true, antes && e.como !== 'casou' ? q.diz : diz(e, no));
  }
  const dosFilhos = no => [...mortos(filhosDe(no.id)).flatMap(n => { const e = direta(n.id); return e ? [{ ...e, ano: anoNasc(n) || e.ano, diz: `${parente(n, 'filho', 'filha')} ${diz(e, n)}` }] : []; }),
    ...(le().soltos.get(no.id) || []).map(s => ({ ...s, diz: `${s.como === 'batismo' ? 'batizou' : 'registrou'} ${s.nm} ${em(s.l.local)}` }))].sort((p, q) => (p.ano || 9999) - (q.ano || 9999));
  /* Prova 7. Filho nascido lá fora diz muito, porque quase ninguém ia daqui para lá. Filho nascido aqui diz pouco, porque o pai pode ter vindo de longe. */
  function pelosFilhos(no) {
    const l = dosFilhos(no), k = l.find(x => x.certo) || l[0], ano = l[0]?.ano;
    if (!k) { const n = mortos(filhosDe(no.id)).find(n => fatoDe(n.id)?.l.tipo === 'fora'); return n ? resposta(fatoDe(n.id), true, `${parente(n, 'filho', 'filha')} ${diz(fatoDe(n.id), n)}`) : null; }
    return l.some(x => x.l.codigo !== k.l.codigo) || (k.l.tipo === 'br' && (podeSerDeFora(no, ano) || (ano >= 1870 && tem(IMIGRANTES, k.l.codigo)))) ? false : resposta(k, true, k.diz);
  }
  function origemDe(id) {
    const no = morto(id); if (!no) return null; // noDe já leva quem aparece em dois ramos para um lugar só
    if (!memo.has(no.id)) { const e = direta(no.id); memo.set(no.id, (e ? resposta(e, !e.certo, e.porque || diz(e, no)) : pelosIrmaos(no) ?? pelosFatos(no) ?? pelosFilhos(no)) || null); }
    return memo.get(no.id);
  }
  document.addEventListener('gente', () => { lido = null; memo.clear(); memoD.clear(); }); // alguém foi anotado na página

  /* Quantos nasceram em cada estado e em cada país. Não conta gente viva, pista, nem a mesma pessoa duas vezes. */
  function resumoOrigens() {
    const m = new Map(), r = { estados: [], paises: [], certas: 0, provaveis: 0, sem: 0, vivos: 0 };
    for (const no of GENTE.values()) {
      if (no.mesmo || no.nivel === 'pista') continue; if (no.vivo) { r.vivos++; continue; }
      const o = origemDe(no.id); if (!o) { r.sem++; continue; }
      const x = m.get(o.codigo) || m.set(o.codigo, { tipo: o.tipo, codigo: o.codigo, nome: o.codigo === 'BR' ? 'Brasil, sem saber o estado' : o.nome, certas: 0, provaveis: 0, total: 0, ids: [] }).get(o.codigo), k = o.provavel ? 'provaveis' : 'certas';
      x[k]++; r[k]++; x.total++; x.ids.push(no.id);
    }
    for (const x of [...m.values()].sort((a, b) => (a.codigo === 'BR') - (b.codigo === 'BR') || b.total - a.total || a.nome.localeCompare(b.nome, 'pt'))) r[x.tipo === 'br' ? 'estados' : 'paises'].push(x);
    return r;
  }

  /* ---------- o que as vistas usam ---------- */

  const artes = new Map(), molde = document.createElement('template');
  /* País sem desenho: um fundo neutro com a sigla */
  const semDesenho = c => `${reta ? `<rect class="bd-neutro" x="-30" y="${-MEIA}" width="60" height="${2 * MEIA}" rx="4"/>` : '<circle r="30" class="bd-neutro"/>'}<text class="bd-sigla" y="${c.length > 2 ? 6.6 : 8}" text-anchor="middle" style="font-size:${c.length > 2 ? 19 : 23}px">${esc(c)}</text>`;
  /* A certa é a bandeira cheia com aro fino. A provável é menor e mais clara, dentro de um aro tracejado. As medidas do aro são da tela, para ele não engrossar nem sumir. */
  function miolo(codigo, r, provavel, borda, feitio) {
    reta = feitio; const arte = BANDEIRAS[codigo] ? BANDEIRAS[codigo]() : semDesenho(codigo); reta = false;
    const u = 30 / r, w = (provavel ? Math.max(1, Math.min(1.8, r * .1)) : Math.max(.7, Math.min(1.2, r * .06))) * u, R = 30 - w / 2, n = r < 9 ? 9 : r < 16 ? 12 : 18, passo = 2 * Math.PI * R / n, H = MEIA - w / 2;
    if (feitio) {
      const q = (c, x, y, mais = '') => `<rect class="${c}" x="${f2(-x)}" y="${f2(-y)}" width="${f2(2 * x)}" height="${f2(2 * y)}" rx="4"${mais}/>`, t = 4 * (R + H) / (r < 9 ? 14 : 18);
      return `${borda ? q('bd-base', 30 + 1.3 * u, MEIA + 1.3 * u) : provavel ? q('bd-base', 30, MEIA) : ''}<g class="bd-arte"${provavel ? ' transform="scale(.8 .76)"' : ''}>${arte}</g>${q('bd-aro', R, H, ` stroke-width="${f2(w)}"${provavel ? ` stroke-dasharray="${f2(t * .6)} ${f2(t * .4)}"` : ''}`)}`;
    }
    return `${borda ? `<circle class="bd-base" r="${f2(30 + 1.5 * u)}"/>` : provavel ? '<circle class="bd-base" r="30"/>' : ''}<g class="bd-arte"${provavel ? ` transform="scale(${r < 9 ? .76 : .8})"` : ''}>${arte}</g>`
      + `<circle class="bd-aro" r="${f2(R)}" stroke-width="${f2(w)}"${provavel ? ` stroke-dasharray="${f2(passo * .6)} ${f2(passo * .4)}"` : ''}/>`;
  }
  const classe = p => `bd${p ? ' bd-p' : ''}`;
  /* A bandeira solta, para o texto da página. Com titulo, o leitor de tela fala o nome; sem ele, é só enfeite. */
  const bandeira = (codigo, { provavel = false, titulo = '', tam = 18, redonda = estado.origem === 'bolinha' } = {}) =>
    `<svg class="bandeira ${classe(provavel)}" width="${tam}" height="${tam}" viewBox="-30 -30 60 60" ${titulo ? `role="img" aria-label="${T(titulo)}"><title>${T(titulo)}</title>` : 'aria-hidden="true">'}${miolo(codigo, tam / 2, provavel, false, !redonda)}</svg>`;
  /* A bandeira dentro de um desenho: um <g> inteiro, sem máscara e sem <use>. A borda clara em volta separa da casa que está por baixo.
     r é o raio da bolinha. A bandeirinha fica no mesmo lugar, um pouco mais larga, para as listras aparecerem. */
  function bandeiraSVG(codigo, cx, cy, r, provavel = false, redonda = estado.origem === 'bolinha') {
    if (!redonda) r *= 1.3; const k = `${codigo}|${r}|${provavel}|${redonda}`; if (!artes.has(k)) { molde.innerHTML = `<svg>${miolo(codigo, r, provavel, true, !redonda)}</svg>`; artes.set(k, molde.content.firstChild); }
    const g = S('g', { class: classe(provavel), transform: `translate(${f2(cx)} ${f2(cy)}) scale(${f2(r / 30 * 100) / 100})` }); g.append(...artes.get(k).cloneNode(true).childNodes); return g;
  }
  /* A marca de origem numa casa desenhada, do jeito escolhido em "Como mostrar". (x, y) é o canto de cima da casa e w a largura.
     Devolve um <g> com data-bandeira, ou null: desligada, sem resposta ou gente viva. É por aqui que toda vista desenha, para a regra valer igual em todas.
     Fica no canto de cima, à direita, um pouco para fora. A vista que usa põe `bandeiras: true`. */
  function marcaOrigem(id, x, y, w, { r = 8, fora = 4 } = {}) {
    const o = estado.origem === 'nao' ? null : origemDe(id); if (!o) return null;
    const g = bandeiraSVG(o.codigo, x + w - r + fora, y + r - fora, r, o.provavel); g.setAttribute('data-bandeira', noDe(id).id); return g;
  }
  /* Para a ficha: a bandeira, o nome do lugar e como se sabe */
  const fichaOrigem = id => { const o = origemDe(id); return o ? `<p class="origem" data-bandeira="${esc(noDe(id).id)}">${bandeira(o.codigo, { provavel: o.provavel, tam: 24 })}<span>${esc(o.nome)}<small>${T(o.porque)}</small></span></p>` : ''; };
  /* As linhas da legenda: a cheia e a tracejada, com a bandeira que mais aparece, e o nome de cada bandeira desta família. Pequena, a da Bahia lembra a da França */
  const legendaOrigem = () => {
    if (estado.origem === 'nao') return ''; const r = resumoOrigens(), c = (r.estados[0] || r.paises[0])?.codigo || 'BR', fig = p => `<span class="casaL orB">${bandeira(c, { provavel: p, tam: 22 })}</span>`;
    return `<ul class="origemL"><li>${fig(false)}Onde nasceu</li><li>${fig(true)}Onde deve ter nascido</li></ul><ul class="origemL">${[...r.estados, ...r.paises].map(o => `<li><span class="casaL orB">${bandeira(o.codigo, { tam: 22 })}</span>${esc(o.nome)}</li>`).join('')}</ul>`;
  };
  return { origemDe, resumoOrigens, bandeira, bandeiraSVG, marcaOrigem, fichaOrigem, legendaOrigem };
})();
