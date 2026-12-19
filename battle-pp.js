// `pp` and `max` are upper bounds. Their lower bounds are `minPP` and `minMax`.
// Keep one remaining-PP interval per candidate maximum so restoration stays capped
// correctly even when the number of PP Ups is unknown.
const BPP = (() => {
  const norm = value => String(value ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const moveId = value => {
    const id = Number(value?.id ?? value);
    return Number.isInteger(id) && V[id]?.pp > 0 && id !== 165 ? id : null;
  };
  const clamp = (value, low, high) => Math.max(low, Math.min(value, high));
  const validPP = value => Number.isInteger(value) && value >= 0;
  const value = (max, low = max, high = low) => ({max, low, high});

  function sync(slot, states, reason) {
    slot.ppStates = states;
    slot.pp = Math.max(...states.map(state => state.high));
    slot.minPP = Math.min(...states.map(state => state.low));
    slot.max = Math.max(...states.map(state => state.max));
    slot.minMax = Math.min(...states.map(state => state.max));
    slot.lastReason = reason;
    return slot;
  }

  function slot(id, maxed = false) {
    id = moveId(id);
    if (id == null) return null;
    const base = Number(V[id].pp);
    const increment = Math.floor(base / 5);
    const maxima = increment === 0 ? [base] : [0, 1, 2, 3].map(ups => base + ups * increment);
    return sync({id, base, uses: 0}, (maxed ? maxima.slice(-1) : maxima).map(max => value(max)), 'initial');
  }

  function temporarySlot(id) {
    const copied = slot(id);
    return copied && sync({...copied, temporary: true}, [value(5)], 'copied');
  }

  function moves(mon) {
    if (!mon) return [];
    if (mon.transformedMoves) return mon.transformedMoves;
    return mon.moves ??= [];
  }

  function ensure(mon, id, options = {}) {
    id = moveId(id);
    if (!mon || id == null) return null;
    const list = moves(mon);
    let found = list.find(candidate => candidate?.id === id);
    if (!found) {
      found = mon.transformedMoves ? temporarySlot(id) : slot(id, options.maxed);
      list.push(found);
    }
    if (!found.ppStates) {
      const initial = slot(id, options.maxed);
      const max = validPP(found.max) && found.max > 0 ? found.max : initial.max;
      const current = validPP(found.pp) ? Math.min(max, found.pp) : max;
      found.base ??= initial.base;
      found.uses ??= 0;
      sync(found, [value(max, current)], 'imported');
    }
    if (options.startUnknown && found.lastReason === 'initial') {
      sync(found, found.ppStates.map(state => value(state.max, 0, state.max)), 'unknown start');
    }
    return found;
  }

  function opposing(user, target) {
    return Boolean(target && target !== user && !target.fainted &&
      (target.side == null || user.side == null || target.side !== user.side));
  }

  const suppressed = (mon, options) => Boolean(mon.abilitySuppressed || mon.effects?.gastroAcid || options.abilitiesSuppressed);

  function abilityBounds(mon, ability, options) {
    if (suppressed(mon, options)) return [0, 0];
    const known = mon.known?.ability === false ? '' : norm(mon.ability);
    if (known && known !== 'unknown') return known === ability ? [1, 1] : [0, 0];
    const possible = [...new Set((D[mon.id]?.a ?? []).map(norm).filter(Boolean))];
    if (!possible.length || mon.transformedMoves) return [0, 1];
    return [Number(possible.length === 1 && possible[0] === ability), Number(possible.includes(ability))];
  }

  function costBounds(mon, targetList, options) {
    if (Number.isInteger(options.ppCost) && options.ppCost >= 0) return [options.ppCost, options.ppCost];
    if (Number.isInteger(options.pressure) && options.pressure >= 0) return [1 + options.pressure, 1 + options.pressure];
    if (options.ignorePressure) return [1, 1];
    if (!targetList.length && options.possibleTargets?.length) {
      const possibilities = options.possibleTargets.map(target => opposing(mon, target) ?
        abilityBounds(target, 'pressure', options) : [0, 0]);
      return [1 + Math.min(...possibilities.map(range => range[0])), 1 + Math.max(...possibilities.map(range => range[1]))];
    }
    return [...new Set(targetList)].filter(target => opposing(mon, target)).reduce(([min, max], target) => {
      const [low, high] = abilityBounds(target, 'pressure', options);
      return [min + low, max + high];
    }, [1, 1]);
  }

  const ownTargets = new Set([
    14, 54, 74, 96, 97, 100, 104, 105, 106, 107, 110, 111, 112, 113, 115, 116,
    118, 133, 135, 150, 151, 156, 159, 160, 164, 182, 187, 194, 197, 203, 208, 214,
    215, 219, 226, 234, 235, 236, 254, 256, 266, 267, 268, 270, 273, 274, 275, 277, 278,
    287, 288, 293, 294, 303, 312, 322, 334, 336, 339, 347, 349, 355, 361, 366, 367,
    379, 381, 383, 392, 393, 397, 417, 455, 456, 461, 468, 469, 475, 476, 483, 489,
    501, 502, 504, 508, 526, 538
  ]);
  const spreadTargets = new Set([
    13, 39, 43, 45, 51, 57, 59, 75, 81, 89, 114, 120, 129, 139, 153, 157, 178, 191,
    195, 196, 201, 222, 230, 239, 240, 241, 257, 258, 284, 286, 289, 298, 300, 304, 314,
    323, 330, 346, 356, 390, 433, 435, 436, 445, 446, 464, 472, 478, 482, 485, 510,
    523, 549, 555
  ]);

  // Convenience for singles and known spread moves. In doubles, callers must
  // resolve the actual target of single-target moves from the log or user input.
  function targetMode(mon, id) {
    id = moveId(id);
    if (id == null || ownTargets.has(id)) return 'own';
    if (id === 174 && !((mon.types ?? D[mon.id]?.t ?? []).includes('Ghost'))) return 'own';
    return spreadTargets.has(id) ? 'spread' : 'single';
  }

  function targets(mon, id, opponents = []) {
    const mode = targetMode(mon, id);
    if (mode === 'own') return [];
    const eligible = opponents.filter(target => opposing(mon, target));
    return mode === 'spread' || eligible.length === 1 ? eligible : [];
  }

  function use(mon, id, targetList = [], options = {}) {
    if (!mon) return null;
    if (options.blocked || options.called || options.hit || options.continuation) {
      return {slot: null, cost: 0, minCost: 0, maxCost: 0, restored: false};
    }
    if (Number(id) === 165) {
      mon.lastMove = 165;
      return {slot: null, cost: 0, minCost: 0, maxCost: 0, restored: false};
    }
    const current = ensure(mon, id, options);
    if (!current) return null;
    mon.lastMove = current.id;
    const [minRequested, maxRequested] = costBounds(mon, targetList, options);
    const usable = current.ppStates.filter(state => minRequested === 0 || state.high > 0);
    current.uses += 1;
    if (!usable.length) {
      current.inconsistent = true;
      return {slot: current, cost: null, minCost: 0, maxCost: maxRequested, restored: false, inconsistent: true};
    }
    const minCost = Math.min(...usable.map(state => Math.min(minRequested, Math.max(1, state.low))));
    const maxCost = Math.max(...usable.map(state => Math.min(maxRequested, state.high)));
    sync(current, usable.map(state => value(
      state.max,
      Math.max(0, Math.max(minRequested > 0 ? 1 : 0, state.low) - maxRequested),
      Math.max(0, state.high - minRequested)
    )), 'used');
    const restored = options.autoLeppa === true && current.pp === 0 &&
      Boolean(restore(mon, current.id, 'Leppa Berry', {...options, observed: false, opponents: options.opponents ?? targetList}));
    return {slot: current, cost: minCost === maxCost ? minCost : null, minCost, maxCost, restored};
  }

  function adjust(mon, id, delta, reason = 'adjusted') {
    if (!Number.isInteger(delta)) return null;
    const current = ensure(mon, id);
    if (!current) return null;
    return sync(current, current.ppStates.map(state => value(
      state.max, clamp(state.low + delta, 0, state.max), clamp(state.high + delta, 0, state.max)
    )), reason);
  }

  // Supply both values when visible. With only current PP, preserve any
  // compatible maximum or widen back to catalog maxima after a correction.
  function set(mon, id, pp, max) {
    if (!validPP(pp) || (max != null && (!validPP(max) || max === 0 || max < pp))) return null;
    id = moveId(id);
    if (!mon || id == null) return null;
    if (max == null && !moves(mon).some(current => current.id === id) &&
      pp > (mon.transformedMoves ? 5 : slot(id).max)) return null;
    const current = ensure(mon, id);
    if (!current) return null;
    let states = max == null ? current.ppStates.filter(state => state.max >= pp) : [value(max)];
    if (!states.length && !current.temporary) states = slot(current.id).ppStates.filter(state => state.max >= pp);
    if (!states.length) return null;
    delete current.inconsistent;
    return sync(current, states.map(state => value(state.max, pp)), 'corrected');
  }

  function spite(mon, id = mon?.lastMove, amount = 4) {
    return validPP(amount) ? adjust(mon, id, -amount, 'Spite') : null;
  }

  function grudge(mon, id = mon?.lastMove) {
    const current = ensure(mon, id);
    if (!current) return null;
    delete current.inconsistent;
    return sync(current, current.ppStates.map(state => value(state.max, 0)), 'Grudge');
  }

  function berryBlocked(mon, options) {
    if (options.unnerve || options.itemsSuppressed || options.embargo || options.magicRoom || options.field?.magicRoom ||
      mon.itemSuppressed || mon.effects?.embargo ||
      (!suppressed(mon, options) && norm(mon.ability) === 'klutz')) return true;
    return (options.opponents ?? []).some(target => opposing(mon, target) &&
      abilityBounds(target, 'unnerve', options)[1] > 0);
  }

  // Held Leppa implies zero PP unless explicitly marked as a forced effect.
  // An observed activation takes precedence over inferred held-item state.
  function restore(mon, id, item, options = {}) {
    if (!mon) return null;
    const name = norm(item);
    if (name === 'elixir' || name === 'maxelixir') {
      return moves(mon).map(current => restore(mon, current.id, name === 'elixir' ? 'Ether' : 'Max Ether',
        {...options, amount: name === 'elixir' ? 10 : options.amount}));
    }
    if (!['leppaberry', 'ether', 'maxether'].includes(name)) return null;
    const heldLeppa = name === 'leppaberry' && options.held !== false;
    if (heldLeppa && options.observed === false &&
      (mon.known?.item === false || norm(mon.item) !== 'leppaberry' || berryBlocked(mon, options))) return null;
    if (id == null && heldLeppa) {
      const candidates = moves(mon).filter(current => current.minPP === 0 || current.pp === 0);
      if (candidates.length !== 1) return null;
      id = candidates[0].id;
    }
    const current = ensure(mon, id);
    if (!current) return null;
    const amount = validPP(options.amount) ? options.amount : name === 'ether' ? 15 : 10;
    if (heldLeppa && options.fromZero !== false) {
      if (options.observed === false && current.pp !== 0) return null;
      const empty = current.ppStates.filter(state => state.low === 0);
      const states = empty.length ? empty : current.ppStates;
      delete current.inconsistent;
      sync(current, states.map(state => value(state.max, Math.min(amount, state.max))), 'Leppa Berry');
    } else if (name === 'maxether') {
      delete current.inconsistent;
      sync(current, current.ppStates.map(state => value(state.max)), item);
    } else {
      adjust(mon, id, amount, item);
    }
    if (heldLeppa) {
      mon.item = '';
      mon.lastConsumedItem = 'Leppa Berry';
    }
    return current;
  }

  // The PokeMMO 2018-08-13 update disabled Leppa recovery via these two effects.
  // An explicit observation takes precedence over inference.
  function recoverItem(mon, source, item = mon?.lastConsumedItem, options = {}) {
    const via = norm(source);
    if (!mon || !item || !['harvest', 'recycle'].includes(via)) return false;
    if (options.observed !== true && (mon.item || norm(item) === 'leppaberry' ||
      (via === 'harvest' && (suppressed(mon, options) || mon.known?.ability === false || norm(mon.ability) !== 'harvest')))) return false;
    mon.item = item;
    mon.lastConsumedItem = '';
    return true;
  }

  function transform(mon, copied = []) {
    if (!mon) return [];
    const ids = Array.isArray(copied) ? copied : moves(copied);
    if (!mon.transformedMoves) mon.transformedMoves = [...new Set(ids.map(moveId).filter(id => id != null))].map(temporarySlot);
    return mon.transformedMoves;
  }

  // Mimic replaces a known slot until switch-out. Sketch changes it permanently.
  function copyMove(mon, source, copied, permanent = Number(source) === 166) {
    if (!mon) return null;
    const list = moves(mon);
    const id = moveId(copied);
    if (id == null || list.some(current => current.id === id)) return null;
    const original = ensure(mon, source);
    if (!original) return null;
    const replacement = permanent && !mon.transformedMoves ? slot(id) : temporarySlot(id);
    if (!permanent && !mon.transformedMoves) replacement.original = original;
    list[list.indexOf(original)] = replacement;
    return replacement;
  }

  function switchOut(mon) {
    if (!mon) return;
    delete mon.transformedMoves;
    delete mon.lastMove;
    delete mon.abilitySuppressed;
    delete mon.itemSuppressed;
    if (mon.moves) mon.moves = mon.moves.map(current => current.original ?? current);
  }

  return {slot, moves, targetMode, targets, use, adjust, set, spite, grudge, restore, recoverItem, transform, copyMove, switchOut};
})();
