var x = Object.defineProperty;
var q = (n, e, s) => e in n ? x(n, e, { enumerable: !0, configurable: !0, writable: !0, value: s }) : n[e] = s;
var r = (n, e, s) => (q(n, typeof e != "symbol" ? e + "" : e, s), s);
const M = {
  /*
  eslint-disable
    @typescript-eslint/no-empty-function,
    @typescript-eslint/no-unused-vars
  */
  addEventListener: (...n) => {
  },
  removeEventListener: (...n) => {
  },
  dispatchEvent: (...n) => {
  }
  /*
  eslint-enable
    @typescript-eslint/no-empty-function,
    @typescript-eslint/no-unused-vars
  */
}, B = {
  userAgent: ""
}, m = () => typeof document < "u" ? document : M, I = () => typeof navigator < "u" ? navigator : B, L = () => I().userAgent.toLowerCase().includes("mac");
let k = !1;
const W = (n) => {
  !L() || n.key !== "Meta" || (k = !0);
}, z = (n) => {
  !k || n.key !== "Meta" || (k = !1, A());
}, v = /* @__PURE__ */ new Map(), S = (n) => n.code || n.key, O = (n) => n.isComposing === !0 || n.key === "Process" || n.key === "Unidentified", U = (n) => {
  v.set(S(n), n);
}, T = (n) => {
  v.delete(S(n));
}, A = () => {
  for (const n of v.values()) {
    const e = new KeyboardEvent("keyup", {
      key: n.key,
      code: n.code,
      bubbles: !0,
      cancelable: !0
    });
    m().dispatchEvent(e);
  }
  v.clear();
}, F = (n) => {
  try {
    const e = () => n();
    return addEventListener("focus", e), () => {
      removeEventListener("focus", e);
    };
  } catch {
  }
}, H = (n) => {
  try {
    const e = () => {
      A(), n();
    }, s = () => {
      m().visibilityState === "hidden" && e();
    };
    return addEventListener("blur", e), addEventListener("pagehide", e), addEventListener("visibilitychange", s), () => {
      removeEventListener("blur", e), removeEventListener("pagehide", e), removeEventListener("visibilitychange", s);
    };
  } catch {
  }
}, j = (n) => {
  try {
    const e = (s) => {
      O(s) || (U(s), W(s), n({
        key: s.key,
        aliases: [`@${s.code}`],
        identity: s.code || void 0,
        originalEvent: s,
        composedPath: () => s.composedPath(),
        preventDefault: () => s.preventDefault()
      }));
    };
    return m().addEventListener("keydown", e), () => m().removeEventListener("keydown", e);
  } catch {
  }
}, N = (n) => {
  try {
    const e = (s) => {
      T(s), z(s), n({
        key: s.key,
        aliases: [`@${s.code}`],
        identity: s.code || void 0,
        originalEvent: s,
        composedPath: () => s.composedPath(),
        preventDefault: () => s.preventDefault()
      });
    };
    return m().addEventListener("keyup", e), () => m().removeEventListener("keyup", e);
  } catch {
  }
};
class w {
  constructor(e) {
    r(this, "_onPressed");
    r(this, "_onPressedWithRepeat");
    r(this, "_onReleased");
    r(this, "_isPressed");
    r(this, "_identity");
    this._isPressed = !1, this._identity = e, typeof e == "function" ? this._onPressedWithRepeat = e : (this._onPressed = e.onPressed, this._onPressedWithRepeat = e.onPressedWithRepeat, this._onReleased = e.onReleased);
  }
  get isEmpty() {
    return !this._onPressed && !this._onPressedWithRepeat && !this._onReleased;
  }
  isOwnHandler(e) {
    return this._identity === e;
  }
  executePressed(e) {
    var s, t;
    this._isPressed || (s = this._onPressed) == null || s.call(this, e), this._isPressed = !0, (t = this._onPressedWithRepeat) == null || t.call(this, e);
  }
  executeReleased(e) {
    var s;
    this._isPressed && ((s = this._onReleased) == null || s.call(this, e)), this._isPressed = !1;
  }
}
const y = class y {
  constructor(e, s, t = {}) {
    r(this, "_normalizedKeyCombo");
    r(this, "_parsedKeyCombo");
    r(this, "_handlerState");
    r(this, "_keyComboEventMapper");
    r(this, "_movingToNextSequenceAt");
    r(this, "_sequenceIndex");
    r(this, "_sequenceAdvancedAt");
    r(this, "_unitIndex");
    r(this, "_lastActiveKeyPresses");
    r(this, "_lastActiveKeyCount");
    r(this, "_isPressedWithFinalUnit");
    r(this, "_matchedKeyPresses");
    this._normalizedKeyCombo = y.normalizeKeyCombo(e), this._parsedKeyCombo = y.parseKeyCombo(e), this._handlerState = new w(t), this._keyComboEventMapper = s, this._movingToNextSequenceAt = 0, this._sequenceIndex = 0, this._sequenceAdvancedAt = 0, this._unitIndex = 0, this._lastActiveKeyPresses = [], this._lastActiveKeyCount = 0, this._isPressedWithFinalUnit = null, this._matchedKeyPresses = /* @__PURE__ */ new Set();
  }
  static parseKeyCombo(e) {
    if (y._parseCache[e])
      return y._parseCache[e];
    const s = e.toLowerCase();
    let t = "", i = [], o = [i], a = [o];
    const d = [a];
    let c = !1;
    for (let h = 0; h < e.length; h += 1)
      if (s[h] === "\\")
        c = !0;
      else if ((s[h] === "+" || s[h] === ">" || s[h] === ",") && !c) {
        if (t)
          throw new Error("cannot have two operators in a row");
        t = s[h];
      } else
        s[h].match(/[^\s]/) && (t && (t === "," ? (i = [], o = [i], a = [o], d.push(a)) : t === ">" ? (i = [], o = [i], a.push(o)) : t === "+" && (i = [], o.push(i)), t = ""), c = !1, i.push(s[h]));
    const l = d.map((h) => h.map((K) => K.map((u) => u.join(""))));
    return y._parseCache[e] = l, l;
  }
  static stringifyKeyCombo(e) {
    return e.map((s) => s.map((t) => t.map((i) => i === "+" ? "\\+" : i === ">" ? "\\>" : i === "," ? "\\," : i).join("+")).join(">")).join(",");
  }
  static normalizeKeyCombo(e) {
    if (y._normalizationCache[e])
      return y._normalizationCache[e];
    const s = this.stringifyKeyCombo(this.parseKeyCombo(e));
    return y._normalizationCache[e] = s, s;
  }
  get isPressed() {
    return !!this._isPressedWithFinalUnit;
  }
  get sequenceIndex() {
    return this.isPressed ? this._parsedKeyCombo.length : this._sequenceIndex;
  }
  get sequenceLength() {
    return this._parsedKeyCombo.length;
  }
  /**
   * Releases the combo if it is pressed and abandons any progress through its
   * sequence.
   *
   * Both halves matter. A combo waiting part way through its sequence — "control
   * + k" typed but not yet completed — is armed without being pressed, so nothing
   * in the normal release path touches it, and it would otherwise swallow whatever
   * key is pressed next, however much later.
   */
  forceRelease(e) {
    this._isPressedWithFinalUnit && (e && this._handlerState.executeReleased(this._wrapEvent(this._lastActiveKeyPresses, {
      key: e.key,
      aliases: new Set(e.aliases),
      identity: e.identity,
      event: e
    })), this._isPressedWithFinalUnit = null), this._resetProgress();
  }
  _resetProgress() {
    this._movingToNextSequenceAt = 0, this._sequenceIndex = 0, this._sequenceAdvancedAt = 0, this._unitIndex = 0, this._lastActiveKeyPresses.length = 0, this._matchedKeyPresses = /* @__PURE__ */ new Set();
  }
  /**
   * Whether the given held key is part of what this combo currently matches:
   * the combo is pressed, or it completed a sequence and waits for the next one.
   */
  claims(e) {
    return (this.isPressed || this._movingToNextSequenceAt !== 0) && this._matchedKeyPresses.has(e);
  }
  /** Whether this combo matches all held keys the other one does, and more. */
  isMoreSpecificThan(e) {
    if (this._matchedKeyPresses.size <= e._matchedKeyPresses.size)
      return !1;
    for (const s of e._matchedKeyPresses)
      if (!this._matchedKeyPresses.has(s))
        return !1;
    return !0;
  }
  isOwnHandler(e) {
    return this._handlerState.isOwnHandler(e);
  }
  executePressed(e) {
    var s, t;
    !((s = this._isPressedWithFinalUnit) != null && s.has(e.key)) && !((t = e.aliases) != null && t.some((i) => {
      var o;
      return (o = this._isPressedWithFinalUnit) == null ? void 0 : o.has(i);
    })) || this._handlerState.executePressed(this._wrapEvent(this._lastActiveKeyPresses, {
      key: e.key,
      aliases: new Set(e.aliases),
      event: e
    }));
  }
  executeReleased(e) {
    var s, t;
    !((s = this._isPressedWithFinalUnit) != null && s.has(e.key)) && !((t = e.aliases) != null && t.some((i) => {
      var o;
      return (o = this._isPressedWithFinalUnit) == null ? void 0 : o.has(i);
    })) || (this._handlerState.executeReleased(this._wrapEvent(this._lastActiveKeyPresses, {
      key: e.key,
      aliases: new Set(e.aliases),
      event: e
    })), this._isPressedWithFinalUnit = null);
  }
  updateState(e, s) {
    const t = e.length, i = t < this._lastActiveKeyCount;
    this._lastActiveKeyCount = t;
    const o = () => {
      this._resetProgress(), this._handlerState.isEmpty && (this._isPressedWithFinalUnit = null);
    };
    this._sequenceAdvancedAt !== 0 && this._sequenceAdvancedAt + s < Date.now() && o();
    const a = this._parsedKeyCombo[this._sequenceIndex], d = a.slice(0, this._unitIndex), c = a.slice(this._unitIndex), l = /* @__PURE__ */ new Set();
    let h = 0;
    const K = (u) => {
      const P = [];
      for (const b of u) {
        let C = -1;
        for (let p = h; p < e.length; p += 1)
          if (e[p].key === b || e[p].aliases.has(b)) {
            C = p;
            break;
          }
        if (C === -1)
          return !1;
        P.push(C);
      }
      for (const b of P)
        l.add(e[b]);
      return h = Math.max(...P) + 1, !0;
    };
    if (i) {
      if (this._movingToNextSequenceAt === 0) {
        if (d.length === 0)
          return o();
        for (const u of d)
          if (!K(u))
            return o();
        return;
      }
      if (this._movingToNextSequenceAt + s < Date.now() || t !== 0)
        return;
      this._movingToNextSequenceAt = 0, this._sequenceIndex += 1, this._sequenceAdvancedAt = Date.now(), this._unitIndex = 0;
      return;
    }
    for (const u of d)
      if (!K(u))
        return o();
    if (this._movingToNextSequenceAt === 0) {
      for (const u of c) {
        if (!K(u))
          return;
        this._unitIndex += 1;
      }
      if (this._matchedKeyPresses = l, this._lastActiveKeyPresses[this._sequenceIndex] = e.slice(0), this._sequenceIndex < this._parsedKeyCombo.length - 1) {
        this._movingToNextSequenceAt = Date.now();
        return;
      }
      this._isPressedWithFinalUnit = new Set(a[a.length - 1]), this._sequenceAdvancedAt = 0;
    }
  }
  _wrapEvent(e, s) {
    return {
      ...this._keyComboEventMapper(e, s),
      keyCombo: this._normalizedKeyCombo,
      keyEvents: e.flat().map((i) => i.event),
      finalKeyEvent: s.event
    };
  }
};
r(y, "_parseCache", {}), r(y, "_normalizationCache", {});
let _ = y;
const D = 1e3;
class E {
  constructor(e = {}) {
    r(this, "sequenceTimeout");
    r(this, "_isActive");
    r(this, "_unbinder");
    r(this, "_onActiveBinder");
    r(this, "_onInactiveBinder");
    r(this, "_onKeyPressedBinder");
    r(this, "_onKeyReleasedBinder");
    r(this, "_keyComboEventMapper");
    r(this, "_selfReleasingKeys");
    r(this, "_keyRemap");
    r(this, "_handlerStates");
    r(this, "_keyComboStates");
    r(this, "_keyComboStatesArray");
    r(this, "_activeKeyPresses");
    r(this, "_activeKeyMap");
    r(this, "_watchedKeyComboStates");
    r(this, "_keyCombosPressedByKey");
    this.sequenceTimeout = D, this._isActive = !0, this._onActiveBinder = () => {
    }, this._onInactiveBinder = () => {
    }, this._onKeyPressedBinder = () => {
    }, this._onKeyReleasedBinder = () => {
    }, this._keyComboEventMapper = () => ({}), this._selfReleasingKeys = [], this._keyRemap = {}, this._handlerStates = {}, this._keyComboStates = {}, this._keyComboStatesArray = [], this._activeKeyPresses = [], this._activeKeyMap = /* @__PURE__ */ new Map(), this._watchedKeyComboStates = {}, this._keyCombosPressedByKey = /* @__PURE__ */ new Map(), this.bindEnvironment(e);
  }
  get pressedKeys() {
    return this._activeKeyPresses.map((e) => e.key);
  }
  bindKey(e, s) {
    var i;
    if (typeof e == "object") {
      for (const o of e)
        this.bindKey(o, s);
      return;
    }
    e = e.toLowerCase();
    const t = new w(s);
    (i = this._handlerStates)[e] ?? (i[e] = []), this._handlerStates[e].push(t);
  }
  unbindKey(e, s) {
    if (typeof e == "object") {
      for (const i of e)
        this.unbindKey(i, s);
      return;
    }
    e = e.toLowerCase();
    const t = this._handlerStates[e];
    if (t)
      if (s)
        for (let i = 0; i < t.length; i += 1)
          t[i].isOwnHandler(s) && (t.splice(i, 1), i -= 1);
      else
        t.length = 0;
  }
  bindKeyCombo(e, s) {
    var i;
    if (typeof e == "object") {
      for (const o of e)
        this.bindKeyCombo(o, s);
      return;
    }
    e = _.normalizeKeyCombo(e);
    const t = new _(e, this._keyComboEventMapper, s);
    (i = this._keyComboStates)[e] ?? (i[e] = []), this._keyComboStates[e].push(t), this._keyComboStatesArray.push(t);
  }
  unbindKeyCombo(e, s) {
    if (typeof e == "object") {
      for (const i of e)
        this.unbindKeyCombo(i, s);
      return;
    }
    e = _.normalizeKeyCombo(e);
    const t = this._keyComboStates[e];
    if (t)
      if (s) {
        for (let i = 0; i < t.length; i += 1)
          if (t[i].isOwnHandler(s)) {
            for (let o = 0; o < this._keyComboStatesArray.length; o += 1)
              this._keyComboStatesArray[o] === t[i] && (this._keyComboStatesArray.splice(o, 1), o -= 1);
            t.splice(i, 1), i -= 1;
          }
      } else
        t.length = 0;
  }
  checkKey(e) {
    return e = e.toLowerCase(), this._activeKeyPresses.some((s) => s.key === e || s.aliases.has(e));
  }
  /**
   * Whether the key combo's keys are held. Unlike a bound combo, this does not
   * compete with other combos: while shift and f are held, `checkKeyCombo('f')`
   * is true even if `shift + f` is bound.
   */
  checkKeyCombo(e) {
    return this._ensureCachedKeyComboState(e).isPressed;
  }
  checkKeyComboSequenceIndex(e) {
    return this._ensureCachedKeyComboState(e).sequenceIndex;
  }
  bindEnvironment(e = {}) {
    this.unbindEnvironment(), this._onActiveBinder = e.onActive ?? F, this._onInactiveBinder = e.onInactive ?? H, this._onKeyPressedBinder = e.onKeyPressed ?? j, this._onKeyReleasedBinder = e.onKeyReleased ?? N, this._keyComboEventMapper = e.mapKeyComboEvent ?? (() => ({})), this._selfReleasingKeys = e.selfReleasingKeys ?? [], this._keyRemap = e.keyRemap ?? {};
    const s = this._onActiveBinder(() => {
      this._isActive = !0;
    }), t = this._onInactiveBinder(() => {
      this._isActive = !1, this.releaseAllKeys();
    }), i = this._onKeyPressedBinder((a) => {
      this._handleKeyPress(a);
    }), o = this._onKeyReleasedBinder((a) => {
      this._handleKeyRelease(a);
    });
    this._unbinder = () => {
      s == null || s(), t == null || t(), i == null || i(), o == null || o();
    };
  }
  unbindEnvironment() {
    var e;
    (e = this._unbinder) == null || e.call(this);
  }
  /**
   * Releases every key currently believed to be held and abandons any progress
   * through a key combo. Call this whenever keyups may have been missed — the
   * page regaining focus, or a modal that stopped propagation of key events.
   *
   * Without a way to do this a single missed keyup is unrecoverable: a stranded
   * key stops all single key combos from matching, and a combo left marked as
   * pressed keeps suppressing shorter combos (see the readme).
   */
  releaseAllKeys() {
    var t;
    const e = [...this._activeKeyPresses];
    for (const i of e)
      this._handleKeyRelease(i.event);
    const s = (t = e[e.length - 1]) == null ? void 0 : t.event;
    for (const i of this._keyComboStatesArray)
      i.forceRelease(s);
    this._activeKeyPresses.length = 0, this._activeKeyMap.clear(), this._keyCombosPressedByKey.clear(), this._updateKeyComboStates();
  }
  _ensureCachedKeyComboState(e) {
    e = _.normalizeKeyCombo(e), this._watchedKeyComboStates[e] || (this._watchedKeyComboStates[e] = new _(e, this._keyComboEventMapper));
    const s = this._watchedKeyComboStates[e];
    return s.updateState(this._activeKeyPresses, this.sequenceTimeout), s;
  }
  _normalizeEvent(e) {
    var i;
    const s = {
      ...e,
      key: e.key.toLowerCase(),
      aliases: ((i = e.aliases) == null ? void 0 : i.map((o) => o.toLowerCase())) ?? []
    }, t = this._keyRemap[s.key];
    t && (s.key = t);
    for (let o = 0; o < s.aliases.length; o += 1) {
      const a = this._keyRemap[s.aliases[o]];
      a && (s.aliases[o] = a);
    }
    return s;
  }
  _identityOf(e) {
    return e.identity ?? e.key;
  }
  _handleKeyPress(e) {
    if (!this._isActive || e.key == null)
      return;
    e = this._normalizeEvent(e);
    const s = this._handlerStates[e.key];
    if (s)
      for (const c of s)
        c.executePressed(e);
    for (let c = 0; c < e.aliases.length; c += 1) {
      const l = this._handlerStates[e.aliases[c]];
      if (l)
        for (const h of l)
          h.executePressed(e);
    }
    const t = this._identityOf(e), i = this._activeKeyMap.get(t);
    if (i)
      i.key = e.key, i.aliases = new Set(e.aliases), i.event = e;
    else {
      const c = {
        key: e.key,
        aliases: new Set(e.aliases),
        identity: t,
        event: e
      };
      this._activeKeyMap.set(t, c), this._activeKeyPresses.push(c);
    }
    this._updateKeyComboStates();
    const o = this._activeKeyMap.get(t), a = this._keyComboStatesArray.filter((c) => c.claims(o)), d = this._pickWinners(a.filter((c) => c.isPressed), a);
    if (d.length > 0) {
      const c = this._keyCombosPressedByKey.get(t) ?? [];
      for (const l of d)
        l.executePressed(e), c.includes(l) || c.push(l);
      this._keyCombosPressedByKey.set(t, c);
    }
  }
  /**
   * The most specific of the pressed combos win. First, a combo loses to any
   * rival that matches all of its held keys and more (`shift + f` over `f`).
   * Among the rest, the longest sequence wins (`control + k, b` over `b`). The
   * order matters: a longer sequence that a shorter but more specific combo
   * beats must not knock that combo out in turn, or nothing fires.
   */
  _pickWinners(e, s) {
    const t = e.filter((o) => !s.some((a) => a.isMoreSpecificThan(o)));
    if (t.length === 0)
      return [];
    const i = Math.max(...t.map((o) => o.sequenceLength));
    return t.filter((o) => o.sequenceLength === i);
  }
  _handleKeyRelease(e) {
    if (e.key == null) {
      const a = e.identity != null ? this._activeKeyMap.get(e.identity) : void 0;
      if (!a)
        return;
      e = { ...e, key: a.key, aliases: [...a.aliases] };
    } else
      e = this._normalizeEvent(e);
    const s = this._identityOf(e), t = this._activeKeyMap.get(s);
    t && t.key !== e.key && (e = {
      ...e,
      key: t.key,
      aliases: [...t.aliases]
    });
    const i = this._handlerStates[e.key];
    if (i)
      for (const a of i)
        a.executeReleased(e);
    for (let a = 0; a < e.aliases.length; a += 1) {
      const d = this._handlerStates[e.aliases[a]];
      if (d)
        for (const c of d)
          c.executeReleased(e);
    }
    if (this._activeKeyMap.has(s)) {
      this._activeKeyMap.delete(s);
      for (let a = 0; a < this._activeKeyPresses.length; a += 1)
        if (this._identityOfKeyPress(this._activeKeyPresses[a]) === s) {
          this._activeKeyPresses.splice(a, 1), a -= 1;
          break;
        }
    }
    this._tryReleaseSelfReleasingKeys(), this._updateKeyComboStates();
    const o = this._keyCombosPressedByKey.get(s);
    if (o) {
      for (const a of o)
        a.executeReleased(e);
      this._keyCombosPressedByKey.delete(s);
    }
  }
  _identityOfKeyPress(e) {
    return e.identity ?? e.key;
  }
  _updateKeyComboStates() {
    for (const e of this._keyComboStatesArray)
      e.updateState(this._activeKeyPresses, this.sequenceTimeout);
  }
  _tryReleaseSelfReleasingKeys() {
    for (const e of this._activeKeyPresses)
      for (const s of this._selfReleasingKeys)
        e.key === s && this._handleKeyRelease(e.event);
  }
}
let R, g;
const G = (n) => {
  g = n ?? new E(R);
}, f = () => (g || G(), g), J = (n) => {
  R = n;
}, Q = (...n) => f().bindKey(...n), V = (...n) => f().unbindKey(...n), X = (...n) => f().bindKeyCombo(...n), Y = (...n) => f().unbindKeyCombo(...n), Z = (...n) => f().checkKey(...n), ee = (...n) => f().checkKeyCombo(...n), se = (...n) => f().releaseAllKeys(...n), te = _.normalizeKeyCombo, ie = _.stringifyKeyCombo, ne = _.parseKeyCombo, ae = (n = {}) => {
  let e, s, t, i;
  return Object.assign(new E({
    ...n,
    onActive(a) {
      e = a;
    },
    onInactive(a) {
      s = a;
    },
    onKeyPressed(a) {
      t = a;
    },
    onKeyReleased(a) {
      i = a;
    }
  }), {
    activate() {
      e();
    },
    deactivate() {
      s();
    },
    press(a) {
      t({ composedPath: () => [], ...a });
    },
    release(a) {
      i({ composedPath: () => [], ...a });
    }
  });
};
export {
  w as HandlerState,
  _ as KeyComboState,
  E as Keystrokes,
  Q as bindKey,
  X as bindKeyCombo,
  F as browserOnActiveBinder,
  H as browserOnInactiveBinder,
  j as browserOnKeyPressedBinder,
  N as browserOnKeyReleasedBinder,
  Z as checkKey,
  ee as checkKeyCombo,
  ae as createTestKeystrokes,
  D as defaultSequenceTimeout,
  f as getGlobalKeystrokes,
  te as normalizeKeyCombo,
  ne as parseKeyCombo,
  se as releaseAllKeys,
  G as setGlobalKeystrokes,
  J as setGlobalKeystrokesOptions,
  ie as stringifyKeyCombo,
  V as unbindKey,
  Y as unbindKeyCombo
};
