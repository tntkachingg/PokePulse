const BWild = (() => {
  const tr = helpText;
  const selfKO = [120, 153, 262, 361, 461, 515];
  const escape = [100, 18, 46, 509, 525];
  const recoil = [26, 36, 38, 66, 136, 344, 394, 413, 452, 457, 528];
  const sleepMoves = [47, 79, 95, 142, 147, 281, 320, 464];
  const statusMoves = [...sleepMoves, 77, 78, 86, 92, 137, 139, 261];
  const statuses = {
    none: ['None', 'Ninguno'], sleep: ['Sleep', 'Sueño'], freeze: ['Freeze', 'Congelación'],
    paralysis: ['Paralysis', 'Parálisis'], burn: ['Burn', 'Quemadura'],
    poison: ['Poison', 'Veneno'], toxic: ['Bad poison', 'Envenenamiento grave']
  };
  const statusAlias = {
    slp: 'sleep', asleep: 'sleep', frz: 'freeze', frozen: 'freeze',
    par: 'paralysis', paralyzed: 'paralysis', brn: 'burn', burned: 'burn',
    psn: 'poison', poisoned: 'poison', tox: 'toxic', badlypoisoned: 'toxic'
  };
  const balls = {
    poke: ['Poké Ball', 'Poké Ball', () => 1], great: ['Great Ball', 'Super Ball', () => 1.5],
    ultra: ['Ultra Ball', 'Ultra Ball', () => 2], quick: ['Quick Ball', 'Veloz Ball', turn => turn === 1 ? 5 : 1],
    timer: ['Timer Ball', 'Turno Ball', turn => Math.min(4, 1 + 0.3 * (turn - 1))],
    custom: ['Custom multiplier', 'Multiplicador personalizado', () => null]
  };
  const norm = name => String(name ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const typesOf = mon => mon.types ?? (mon.effects?.soak ? ['Water'] : D[mon.id]?.t ?? []);
  const confirmedAbility = mon => mon.abilitySuppressed || mon.effects?.gastroAcid || mon.known?.ability === false ? '' : norm(mon.ability);
  const statusKey = name => statusAlias[norm(name)] ?? (Object.hasOwn(statuses, norm(name)) ? norm(name) : 'none');
  const statusFactor = status => ['sleep', 'freeze'].includes(status) ? 2 : status === 'none' ? 1 : 1.5;
  const boxed = (label, body) => `<div class="tile stack tight"><strong>${label}</strong>${body}</div>`;
  const ppLabel = slot => slot.minPP != null && slot.minPP !== slot.pp ? `${slot.minPP}–${slot.pp}` : String(slot.pp);
  const moveLabel = id => translate(V[id].n);

  function numberInput(id, label, val, min, max, step = 1, placeholder = '') {
    return `<label class="field"><span>${label}</span><input type="number" id="${id}" min="${min}" max="${max}"
      step="${step}" value="${esc(val ?? '')}" placeholder="${esc(placeholder)}"></label>`;
  }

  function dropdown(id, label, picked, entries) {
    const options = entries.map(([value, name]) => `<option value="${esc(value)}"${String(picked) === String(value) ? ' selected' : ''}>${esc(name)}</option>`);
    return `<label class="field"><span>${label}</span><select id="${id}">${options.join('')}</select></label>`;
  }

  function active(battle, side) {
    return (battle.active?.[side] ?? []).map(index => [index, battle.teams?.[side]?.[index]])
      .filter(([, mon]) => mon?.hp > 0 && D[mon.id]);
  }

  function target(battle) {
    const lineup = active(battle, 1);
    return lineup.find(([index]) => index === battle.wild?.target) ?? lineup[0];
  }

  function learnableAt(mon, id) {
    return (D[mon.id]?.m?.[id] ?? []).some(method => {
      const level = /^Lv\.\s*(\d+)$/i.exec(method)?.[1];
      return level && Number(level) <= Number(mon.level);
    });
  }

  function riskLine(mon, ids, label) {
    const tracked = BPP.moves(mon);
    const canInfer = !mon.transformedMoves && !(tracked.length === 4 && tracked.every(slot => slot.observed));
    const options = ids.filter(id => V[id]).flatMap(id => {
      const slot = tracked.find(move => move.id === id);
      if (slot) return [`${moveLabel(id)} (${ppLabel(slot)} PP)`];
      if (canInfer && learnableAt(mon, id)) return [`${moveLabel(id)} (${tr('possible', 'posible')})`];
      return [];
    });
    return options.length ? `<div><strong>${label}</strong><div class="muted">${esc(options.join(' · '))}</div></div>` : '';
  }

  function risks(mon, allies, field) {
    const trapped = mon.effects?.trapped || mon.effects?.meanLook;
    const damp = [...allies, mon].some(member => confirmedAbility(member) === 'damp');
    const seen = BPP.moves(mon);
    const speciesTypes = typesOf(mon);
    const ability = confirmedAbility(mon);
    const goggles = mon.known?.item !== false && norm(mon.item) === 'safetygoggles' && !field?.magicRoom &&
      !mon.itemSuppressed && ability !== 'klutz';
    const sand = ['sand', 'sandstorm'].includes(norm(field?.weather)) && !speciesTypes.some(type => ['Rock', 'Steel', 'Ground'].includes(type)) &&
      !['sandforce', 'sandrush', 'sandveil'].includes(ability);
    const hail = norm(field?.weather) === 'hail' && !speciesTypes.includes('Ice') && ability !== 'icebody';
    const weatherBlocked = goggles || ['magicguard', 'overcoat'].includes(ability) ||
      [...allies, mon].some(member => ['airlock', 'cloudnine'].includes(confirmedAbility(member)));
    const status = statusKey(mon.status);
    const residual = [
      !weatherBlocked && sand ? tr('Sandstorm', 'Tormenta de arena') : '',
      !weatherBlocked && hail ? tr('Hail', 'Granizo') : '',
      ability !== 'magicguard' && (status === 'burn' || ['poison', 'toxic'].includes(status) && ability !== 'poisonheal') ? tr(...statuses[status]) : '',
      mon.effects?.leechSeed ? tr('Leech Seed', 'Drenadoras') : '',
      mon.effects?.perishSong ? tr('Perish Song', 'Canto Mortal') : ''
    ].filter(Boolean);
    const lines = [
      riskLine(mon, damp ? selfKO.filter(id => ![120, 153].includes(id)) : selfKO, tr('Self-KO', 'Autodebilitamiento')),
      riskLine(mon, trapped ? escape.filter(id => id !== 100) : escape, tr('Escape or forced switch', 'Huida o cambio forzado')),
      riskLine(mon, recoil, tr('Recoil or crash damage', 'Daño de retroceso o de caída')),
      riskLine(mon, [195], tr('Perish Song risk', 'Riesgo de Canto Mortal')),
      residual.length ? `<div><strong>${tr('Residual damage or countdown', 'Daño residual o cuenta atrás')}</strong><div class="muted">${esc(residual.join(' · '))}</div></div>` : '',
      seen.length === 4 && seen.every(slot => slot.pp === 0) ?
        `<p class="warn">${tr('All four tracked moves are exhausted. Struggle can cause recoil.', 'Los cuatro movimientos registrados están agotados. Combate puede causar daño de retroceso.')}</p>` : ''
    ].filter(Boolean);
    if (damp) lines.push(`<small>${tr('Active Damp blocks Selfdestruct and Explosion.', 'Humedad activa bloquea Autodestrucción y Explosión.')}</small>`);
    return boxed(tr('Encounter risks', 'Riesgos del encuentro'), lines.join('') ||
      `<small>${tr('Tracked moves and level-up data show no listed risk.', 'Los movimientos registrados y de nivel no muestran riesgos de la lista.')}</small>`);
  }

  function catcher(mon, allies, field) {
    const types = typesOf(mon);
    const ability = confirmedAbility(mon);
    const goggles = norm(mon.item) === 'safetygoggles' && mon.known?.item !== false && !mon.itemSuppressed &&
      !field?.magicRoom && ability !== 'klutz';
    const ghost = types.includes('Ghost') && !mon.effects?.foresight && !mon.effects?.odorSleuth;
    const powder = types.includes('Grass') || ability === 'overcoat' || goggles;
    const sleep = ['insomnia', 'vitalspirit', 'sweetveil'].includes(ability);
    const tools = allies.flatMap(ally => BPP.moves(ally).filter(slot => slot.id === 206 || statusMoves.includes(slot.id))
      .map(slot => {
        let restriction = '';
        if (slot.id === 206 && ghost && confirmedAbility(ally) !== 'scrappy') restriction = tr('Ghost immunity', 'Inmunidad de Fantasma');
        else if ([77, 78, 79, 147].includes(slot.id) && powder) restriction = tr('Powder immunity', 'Inmunidad a polvos');
        else if (sleepMoves.includes(slot.id) && sleep) restriction = tr('Sleep immunity', 'Inmunidad al sueño');
        else if (slot.id === 86 && types.includes('Ground')) restriction = tr('Ground immunity', 'Inmunidad de Tierra');
        else if ([78, 86, 137].includes(slot.id) && types.includes('Electric')) restriction = tr('Paralysis immunity', 'Inmunidad a la parálisis');
        return `<div>${esc(D[ally.id].n)} · ${esc(moveLabel(slot.id))} · ${ppLabel(slot)} PP${restriction ? ` · <span class="warn">${restriction}</span>` : ''}</div>`;
      }));
    const current = statusKey(mon.status);
    return boxed(tr('Capture moves and status', 'Movimientos y estado para la captura'),
      `<div>${tr('Target status', 'Estado del objetivo')} · ${tr(...statuses[current])}</div>` + (tools.join('') ||
      `<small>${tr('Add False Swipe or status moves to an active ally to track their PP.', 'Añade Falsotortazo o movimientos de estado a un aliado activo para registrar sus PP.')}</small>`));
  }

  // PokeMMO has species and encounter-specific values. Model the standard
  // four shake checks with the manually supplied species rate or a catalog rate.
  function chance(rate, ball, hp, maxHP, status) {
    if (![rate, ball, hp, maxHP].every(Number.isFinite) || !Number.isInteger(rate) || rate < 1 || rate > 255 ||
      ball <= 0 || hp < 1 || hp > maxHP) return null;
    const x = (3 * maxHP - 2 * hp) * rate * ball * statusFactor(statusKey(status)) / (3 * maxHP);
    if (x >= 255) return 1;
    const y = Math.floor(1048560 / Math.sqrt(Math.sqrt(16711680 / x)));
    return (y / 65536) ** 4;
  }

  function estimate(battle, index, mon) {
    const prefs = battle.wild ?? {};
    const input = prefs.details?.[index] ?? {};
    const catalog = D[mon.id].catchRate ?? D[mon.id].catch_rate;
    const rate = input.rate ?? catalog;
    const maxHP = input.maxHP ?? BMath.stats(mon)?.[0];
    const liveHP = mon.hpValue ?? Math.max(1, Math.round(maxHP * mon.hp / 100));
    const hp = input.hp ?? liveHP;
    const chosen = Object.hasOwn(balls, prefs.ball) ? prefs.ball : 'poke';
    const turn = Number.isInteger(battle.turn) && battle.turn > 0 ? battle.turn : 1;
    const multiplier = chosen === 'custom' ? prefs.multiplier : balls[chosen][2](turn);
    const status = input.status ?? statusKey(mon.status);
    const odds = chance(rate, multiplier, hp, maxHP, status);
    const line = odds == null ? (rate == null ? tr('Enter the PokeMMO catch rate for this encounter.', 'Introduce la tasa de captura de PokeMMO para este encuentro.') :
      tr('Enter valid HP and Ball values.', 'Introduce valores válidos de PS y de Ball.')) :
      tr(`Estimated chance per throw · ${(odds * 100).toFixed(2)}%`, `Probabilidad estimada por lanzamiento · ${(odds * 100).toFixed(2)}%`);
    return boxed(tr('Capture estimate', 'Estimación de captura'),
      `<div class="two">${numberInput('blWildRate', tr('Catch rate (1–255)', 'Tasa de captura (1–255)'), rate, 1, 255, 1, tr('Enter rate', 'Introduce la tasa'))}
      ${dropdown('blWildBall', tr('Ball', 'Ball'), chosen, Object.entries(balls).map(([key, ball]) => [key, tr(...ball)]))}
      ${chosen === 'custom' ? numberInput('blWildMultiplier', tr('Ball multiplier', 'Multiplicador de la Ball'), multiplier, 0.01, 100, 0.01) : ''}
      ${numberInput('blWildHP', tr('Current HP override', 'PS actuales manuales'), input.hp, 1, 9999, 1, liveHP)}
      ${numberInput('blWildMaxHP', tr('Max HP override', 'PS máximos manuales'), input.maxHP, 1, 9999, 1, maxHP)}
      ${dropdown('blWildStatus', tr('Status for estimate', 'Estado para la estimación'), input.status ?? '', [
        ['', tr('Tracked status', 'Estado registrado')], ...Object.entries(statuses).map(([key, labels]) => [key, tr(...labels)])
      ])}</div>
      <output aria-live="polite">${esc(line)}${multiplier > 0 ? ` · ×${Number(multiplier.toFixed(2))}` : ''}</output>
      <small>${tr('Uses tracked HP and modeled max HP unless you enter exact values. Encounter restrictions and server-specific modifiers can change the outcome.',
        'Usa los PS registrados y el máximo estimado salvo que introduzcas valores exactos. Las restricciones del encuentro y los modificadores del servidor pueden cambiar el resultado.')}</small>`);
  }

  function view(battle) {
    if (!battle || battle.mode !== 'PvE') return '';
    const selected = target(battle);
    if (!selected) return boxed(tr('Wild capture', 'Captura en estado salvaje'),
      `<small>${tr('An active wild opponent will appear here.', 'Aquí aparecerá un rival salvaje activo.')}</small>`);
    const [index, mon] = selected;
    const lineup = active(battle, 1);
    const allies = active(battle, 0).map(([, member]) => member);
    const choice = lineup.length > 1 ? dropdown('blWildTarget', tr('Capture target', 'Objetivo de captura'), index,
      lineup.map(([slot, member]) => [slot, `${D[member.id].n} · ${tr('Slot', 'Puesto')} ${slot + 1}`])) : '';
    return `<section class="card stack" aria-label="${tr('Wild capture', 'Captura en estado salvaje')}">
      <h2>${tr('Wild capture', 'Captura en estado salvaje')} · ${esc(D[mon.id].n)}</h2>${choice}
      <div class="two">${risks(mon, allies, battle.field)}${catcher(mon, allies, battle.field)}</div>
      ${estimate(battle, index, mon)}</section>`;
  }

  function action(key, raw, battle) {
    if (battle?.mode !== 'PvE') return false;
    const selected = target(battle);
    if (!selected) return false;
    const names = {blWildRate: 'rate', blWildHP: 'hp', blWildMaxHP: 'maxHP', blWildStatus: 'status'};
    if (!['blWildTarget', 'blWildBall', 'blWildMultiplier'].includes(key) && !Object.hasOwn(names, key)) return false;
    const prefs = battle.wild ??= {};
    const rawNum = Number(raw);
    if (key === 'blWildTarget') {
      if (!active(battle, 1).some(([index]) => index === rawNum)) return false;
      prefs.target = rawNum;
    } else if (key === 'blWildBall') {
      if (!Object.hasOwn(balls, raw)) return false;
      prefs.ball = raw;
    } else if (key === 'blWildMultiplier') {
      if (raw !== '' && (!Number.isFinite(rawNum) || rawNum <= 0 || rawNum > 100)) return false;
      prefs.multiplier = raw === '' ? undefined : rawNum;
    } else {
      const name = names[key];
      const details = prefs.details ??= {};
      const row = details[selected[0]] ??= {};
      if (raw === '') delete row[name];
      else if (name === 'status' && Object.hasOwn(statuses, raw)) row.status = raw;
      else if (name !== 'status' && Number.isInteger(rawNum) && rawNum >= 1 && rawNum <= (name === 'rate' ? 255 : 9999)) row[name] = rawNum;
      else return false;
    }
    render();
    return true;
  }

  return {view, action, chance};
})();
