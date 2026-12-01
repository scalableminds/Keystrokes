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
}, K = () => typeof document < "u" ? document : M, I = () => typeof navigator < "u" ? navigator : B, L = () => I().userAgent.toLowerCase().includes("mac");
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
    K().dispatchEvent(e);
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
      K().visibilityState === "hidden" && e();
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
    return K().addEventListener("keydown", e), () => K().removeEventListener("keydown", e);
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
    return K().addEventListener("keyup", e), () => K().removeEventListener("keyup", e);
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
const l = class l {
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
    this._normalizedKeyCombo = l.normalizeKeyCombo(e), this._parsedKeyCombo = l.parseKeyCombo(e), this._handlerState = new w(t), this._keyComboEventMapper = s, this._movingToNextSequenceAt = 0, this._sequenceIndex = 0, this._sequenceAdvancedAt = 0, this._unitIndex = 0, this._lastActiveKeyPresses = [], this._lastActiveKeyCount = 0, this._isPressedWithFinalUnit = null, this._matchedKeyPresses = /* @__PURE__ */ new Set();
  }
  static parseKeyCombo(e) {
    if (l._parseCache[e])
      return l._parseCache[e];
    const s = e.toLowerCase();
    let t = "", i = [], o = [i], a = [o];
    const y = [a];
    let h = !1;
    for (let c = 0; c < e.length; c += 1)
      if (s[c] === "\\")
        h = !0;
      else if ((s[c] === "+" || s[c] === ">" || s[c] === ",") && !h) {
        if (t)
          throw new Error("cannot have two operators in a row");
        t = s[c];
      } else
        s[c].match(/[^\s]/) && (t && (t === "," ? (i = [], o = [i], a = [o], y.push(a)) : t === ">" ? (i = [], o = [i], a.push(o)) : t === "+" && (i = [], o.push(i)), t = ""), h = !1, i.push(s[c]));
    const d = y.map((c) => c.map((m) => m.map((u) => u.join(""))));
    return l._parseCache[e] = d, d;
  }
  static stringifyKeyCombo(e) {
    return e.map((s) => s.map((t) => t.map((i) => i === "+" ? "\\+" : i === ">" ? "\\>" : i === "," ? "\\," : i).join("+")).join(">")).join(",");
  }
  static normalizeKeyCombo(e) {
    if (l._normalizationCache[e])
      return l._normalizationCache[e];
    const s = this.stringifyKeyCombo(this.parseKeyCombo(e));
    return l._normalizationCache[e] = s, s;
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
    this._movingToNextSequenceAt = 0, this._sequenceIndex = 0, this._sequenceAdvancedAt = 0, this._unitIndex = 0, this._lastActiveKeyPresses.length = 0;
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
    const a = this._parsedKeyCombo[this._sequenceIndex], y = a.slice(0, this._unitIndex), h = a.slice(this._unitIndex);
    if (i) {
      if (this._movingToNextSequenceAt === 0)
        return o();
      if (this._movingToNextSequenceAt + s < Date.now() || t !== 0)
        return;
      this._movingToNextSequenceAt = 0, this._sequenceIndex += 1, this._sequenceAdvancedAt = Date.now(), this._unitIndex = 0;
      return;
    }
    const d = /* @__PURE__ */ new Set();
    let c = 0;
    const m = (u) => {
      const P = [];
      for (const b of u) {
        let C = -1;
        for (let p = c; p < e.length; p += 1)
          if (e[p].key === b || e[p].aliases.has(b)) {
            C = p;
            break;
          }
        if (C === -1)
          return !1;
        P.push(C);
      }
      for (const b of P)
        d.add(e[b]);
      return c = Math.max(...P) + 1, !0;
    };
    for (const u of y)
      if (!m(u))
        return o();
    if (this._movingToNextSequenceAt === 0) {
      for (const u of h) {
        if (!m(u))
          return;
        this._unitIndex += 1;
      }
      if (this._matchedKeyPresses = d, this._lastActiveKeyPresses[this._sequenceIndex] = e.slice(0), this._sequenceIndex < this._parsedKeyCombo.length - 1) {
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
r(l, "_parseCache", {}), r(l, "_normalizationCache", {});
let _ = l;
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
      for (const h of s)
        h.executePressed(e);
    for (let h = 0; h < e.aliases.length; h += 1) {
      const d = this._handlerStates[e.aliases[h]];
      if (d)
        for (const c of d)
          c.executePressed(e);
    }
    const t = this._identityOf(e), i = this._activeKeyMap.get(t);
    if (i)
      i.key = e.key, i.aliases = new Set(e.aliases), i.event = e;
    else {
      const h = {
        key: e.key,
        aliases: new Set(e.aliases),
        identity: t,
        event: e
      };
      this._activeKeyMap.set(t, h), this._activeKeyPresses.push(h);
    }
    this._updateKeyComboStates();
    const o = this._activeKeyMap.get(t), a = this._keyComboStatesArray.filter((h) => h.claims(o)), y = a.filter((h) => h.isPressed);
    if (y.length > 0) {
      const h = Math.max(...y.map((c) => c.sequenceLength)), d = this._keyCombosPressedByKey.get(t) ?? [];
      for (const c of y)
        c.sequenceLength === h && (a.some((m) => m.isMoreSpecificThan(c)) || (c.executePressed(e), d.includes(c) || d.push(c)));
      d.length > 0 && this._keyCombosPressedByKey.set(t, d);
    }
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
      const y = this._handlerStates[e.aliases[a]];
      if (y)
        for (const h of y)
          h.executeReleased(e);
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
