var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// node_modules/preact/dist/preact.module.js
var n;
var l;
var u;
var t;
var i;
var r;
var o;
var e;
var f;
var c;
var a;
var s;
var h;
var p;
var v;
var y;
var d = {};
var w = [];
var _ = /acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i;
var g = Array.isArray;
function m(n2, l3) {
  for (var u4 in l3) n2[u4] = l3[u4];
  return n2;
}
__name(m, "m");
function b(n2) {
  n2 && n2.parentNode && n2.parentNode.removeChild(n2);
}
__name(b, "b");
function k(l3, u4, t3) {
  var i3, r3, o3, e3 = {};
  for (o3 in u4) "key" == o3 ? i3 = u4[o3] : "ref" == o3 ? r3 = u4[o3] : e3[o3] = u4[o3];
  if (arguments.length > 2 && (e3.children = arguments.length > 3 ? n.call(arguments, 2) : t3), "function" == typeof l3 && null != l3.defaultProps) for (o3 in l3.defaultProps) void 0 === e3[o3] && (e3[o3] = l3.defaultProps[o3]);
  return x(l3, e3, i3, r3, null);
}
__name(k, "k");
function x(n2, t3, i3, r3, o3) {
  var e3 = { type: n2, props: t3, key: i3, ref: r3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: null == o3 ? ++u : o3, __i: -1, __u: 0 };
  return null == o3 && null != l.vnode && l.vnode(e3), e3;
}
__name(x, "x");
function S(n2) {
  return n2.children;
}
__name(S, "S");
function C(n2, l3) {
  this.props = n2, this.context = l3;
}
__name(C, "C");
function $(n2, l3) {
  if (null == l3) return n2.__ ? $(n2.__, n2.__i + 1) : null;
  for (var u4; l3 < n2.__k.length; l3++) if (null != (u4 = n2.__k[l3]) && null != u4.__e) return u4.__e;
  return "function" == typeof n2.type ? $(n2) : null;
}
__name($, "$");
function I(n2) {
  if (n2.__P && n2.__d) {
    var u4 = n2.__v, t3 = u4.__e, i3 = [], r3 = [], o3 = m({}, u4);
    o3.__v = u4.__v + 1, l.vnode && l.vnode(o3), q(n2.__P, o3, u4, n2.__n, n2.__P.namespaceURI, 32 & u4.__u ? [t3] : null, i3, null == t3 ? $(u4) : t3, !!(32 & u4.__u), r3), o3.__v = u4.__v, o3.__.__k[o3.__i] = o3, D(i3, o3, r3), u4.__e = u4.__ = null, o3.__e != t3 && P(o3);
  }
}
__name(I, "I");
function P(n2) {
  if (null != (n2 = n2.__) && null != n2.__c) return n2.__e = n2.__c.base = null, n2.__k.some(function(l3) {
    if (null != l3 && null != l3.__e) return n2.__e = n2.__c.base = l3.__e;
  }), P(n2);
}
__name(P, "P");
function A(n2) {
  (!n2.__d && (n2.__d = true) && i.push(n2) && !H.__r++ || r != l.debounceRendering) && ((r = l.debounceRendering) || o)(H);
}
__name(A, "A");
function H() {
  try {
    for (var n2, l3 = 1; i.length; ) i.length > l3 && i.sort(e), n2 = i.shift(), l3 = i.length, I(n2);
  } finally {
    i.length = H.__r = 0;
  }
}
__name(H, "H");
function L(n2, l3, u4, t3, i3, r3, o3, e3, f4, c3, a3) {
  var s3, h3, p3, v3, y3, _2, g2 = t3 && t3.__k || w, m3 = l3.length;
  for (f4 = T(u4, l3, g2, f4, m3), s3 = 0; s3 < m3; s3++) null != (p3 = u4.__k[s3]) && (h3 = -1 != p3.__i && g2[p3.__i] || d, p3.__i = s3, _2 = q(n2, p3, h3, i3, r3, o3, e3, f4, c3, a3), v3 = p3.__e, p3.ref && h3.ref != p3.ref && (h3.ref && J(h3.ref, null, p3), a3.push(p3.ref, p3.__c || v3, p3)), null == y3 && null != v3 && (y3 = v3), 4 & p3.__u ? (f4 = j(p3, f4, n2), h3.__e && (h3.__e = null)) : "function" == typeof p3.type && void 0 !== _2 ? f4 = _2 : v3 && (f4 = v3.nextSibling), p3.__u &= -7);
  return u4.__e = y3, f4;
}
__name(L, "L");
function T(n2, l3, u4, t3, i3) {
  var r3, o3, e3, f4, c3, a3 = u4.length, s3 = a3, h3 = 0;
  for (n2.__k = new Array(i3), r3 = 0; r3 < i3; r3++) null != (o3 = l3[r3]) && "boolean" != typeof o3 && "function" != typeof o3 ? ("string" == typeof o3 || "number" == typeof o3 || "bigint" == typeof o3 || o3.constructor == String ? o3 = n2.__k[r3] = x(null, o3, null, null, null) : g(o3) ? o3 = n2.__k[r3] = x(S, { children: o3 }, null, null, null) : void 0 === o3.constructor && o3.__b > 0 ? o3 = n2.__k[r3] = x(o3.type, o3.props, o3.key, o3.ref ? o3.ref : null, o3.__v) : n2.__k[r3] = o3, f4 = r3 + h3, o3.__ = n2, o3.__b = n2.__b + 1, e3 = null, -1 != (c3 = o3.__i = O(o3, u4, f4, s3)) && (s3--, (e3 = u4[c3]) && (e3.__u |= 2)), null == e3 || null == e3.__v ? (-1 == c3 && (i3 > a3 ? h3-- : i3 < a3 && h3++), "function" != typeof o3.type && (o3.__u |= 4)) : c3 != f4 && (c3 == f4 - 1 ? h3-- : c3 == f4 + 1 ? h3++ : (c3 > f4 ? h3-- : h3++, o3.__u |= 4))) : n2.__k[r3] = null;
  if (s3) for (r3 = 0; r3 < a3; r3++) null != (e3 = u4[r3]) && 0 == (2 & e3.__u) && (e3.__e == t3 && (t3 = $(e3)), K(e3, e3));
  return t3;
}
__name(T, "T");
function j(n2, l3, u4) {
  var t3, i3;
  if ("function" == typeof n2.type) {
    for (t3 = n2.__k, i3 = 0; t3 && i3 < t3.length; i3++) t3[i3] && (t3[i3].__ = n2, l3 = j(t3[i3], l3, u4));
    return l3;
  }
  n2.__e != l3 && (l3 && n2.type && !l3.parentNode && (l3 = $(n2)), l3 = u4.insertBefore(n2.__e, l3 || null));
  do {
    l3 = l3 && l3.nextSibling;
  } while (null != l3 && 8 == l3.nodeType);
  return l3;
}
__name(j, "j");
function O(n2, l3, u4, t3) {
  var i3, r3, o3, e3 = n2.key, f4 = n2.type, c3 = l3[u4], a3 = null != c3 && 0 == (2 & c3.__u);
  if (null === c3 && null == e3 || a3 && e3 == c3.key && f4 == c3.type) return u4;
  if (t3 > (a3 ? 1 : 0)) {
    for (i3 = u4 - 1, r3 = u4 + 1; i3 >= 0 || r3 < l3.length; ) if (null != (c3 = l3[o3 = i3 >= 0 ? i3-- : r3++]) && 0 == (2 & c3.__u) && e3 == c3.key && f4 == c3.type) return o3;
  }
  return -1;
}
__name(O, "O");
function z(n2, l3, u4) {
  "-" == l3[0] ? n2.setProperty(l3, null == u4 ? "" : u4) : n2[l3] = null == u4 ? "" : "number" != typeof u4 || _.test(l3) ? u4 : u4 + "px";
}
__name(z, "z");
function N(n2, l3, u4, t3, i3) {
  var r3, o3;
  n: if ("style" == l3) if ("string" == typeof u4) n2.style.cssText = u4;
  else {
    if ("string" == typeof t3 && (n2.style.cssText = t3 = ""), t3) for (l3 in t3) u4 && l3 in u4 || z(n2.style, l3, "");
    if (u4) for (l3 in u4) t3 && u4[l3] == t3[l3] || z(n2.style, l3, u4[l3]);
  }
  else if ("o" == l3[0] && "n" == l3[1]) r3 = l3 != (l3 = l3.replace(s, "$1")), o3 = l3.toLowerCase(), l3 = o3 in n2 || "onFocusOut" == l3 || "onFocusIn" == l3 ? o3.slice(2) : l3.slice(2), n2.l || (n2.l = {}), n2.l[l3 + r3] = u4, u4 ? t3 ? u4[a] = t3[a] : (u4[a] = h, n2.addEventListener(l3, r3 ? v : p, r3)) : n2.removeEventListener(l3, r3 ? v : p, r3);
  else {
    if ("http://www.w3.org/2000/svg" == i3) l3 = l3.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
    else if ("width" != l3 && "height" != l3 && "href" != l3 && "list" != l3 && "form" != l3 && "tabIndex" != l3 && "download" != l3 && "rowSpan" != l3 && "colSpan" != l3 && "role" != l3 && "popover" != l3 && l3 in n2) try {
      n2[l3] = null == u4 ? "" : u4;
      break n;
    } catch (n3) {
    }
    "function" == typeof u4 || (null == u4 || false === u4 && "-" != l3[4] ? n2.removeAttribute(l3) : n2.setAttribute(l3, "popover" == l3 && 1 == u4 ? "" : u4));
  }
}
__name(N, "N");
function V(n2) {
  return function(u4) {
    if (this.l) {
      var t3 = this.l[u4.type + n2];
      if (null == u4[c]) u4[c] = h++;
      else if (u4[c] < t3[a]) return;
      return t3(l.event ? l.event(u4) : u4);
    }
  };
}
__name(V, "V");
function q(n2, u4, t3, i3, r3, o3, e3, f4, c3, a3) {
  var s3, h3, p3, v3, y3, d3, _2, k3, x2, M, I2, P2, A3, H2, T3, j3, F = u4.type;
  if (void 0 !== u4.constructor) return null;
  128 & t3.__u && (c3 = !!(32 & t3.__u), o3 = [f4 = u4.__e = t3.__e]), (s3 = l.__b) && s3(u4);
  n: if ("function" == typeof F) {
    h3 = e3.length;
    try {
      if (x2 = u4.props, M = F.prototype && F.prototype.render, I2 = (s3 = F.contextType) && i3[s3.__c], P2 = s3 ? I2 ? I2.props.value : s3.__ : i3, t3.__c ? k3 = (p3 = u4.__c = t3.__c).__ = p3.__E : (M ? u4.__c = p3 = new F(x2, P2) : (u4.__c = p3 = new C(x2, P2), p3.constructor = F, p3.render = Q), I2 && I2.sub(p3), p3.state || (p3.state = {}), p3.__n = i3, v3 = p3.__d = true, p3.__h = [], p3._sb = []), M && null == p3.__s && (p3.__s = p3.state), M && null != F.getDerivedStateFromProps && (p3.__s == p3.state && (p3.__s = m({}, p3.__s)), m(p3.__s, F.getDerivedStateFromProps(x2, p3.__s))), y3 = p3.props, d3 = p3.state, p3.__v = u4, v3) M && null == F.getDerivedStateFromProps && null != p3.componentWillMount && p3.componentWillMount(), M && null != p3.componentDidMount && p3.__h.push(p3.componentDidMount);
      else {
        if (M && null == F.getDerivedStateFromProps && x2 !== y3 && null != p3.componentWillReceiveProps && p3.componentWillReceiveProps(x2, P2), u4.__v == t3.__v || !p3.__e && null != p3.shouldComponentUpdate && false === p3.shouldComponentUpdate(x2, p3.__s, P2)) {
          u4.__v != t3.__v && (p3.props = x2, p3.state = p3.__s, p3.__d = false), u4.__e = t3.__e, u4.__k = t3.__k, u4.__k.some(function(n3) {
            n3 && (n3.__ = u4);
          }), w.push.apply(p3.__h, p3._sb), p3._sb = [], p3.__h.length && e3.push(p3), f4 = $(t3);
          break n;
        }
        null != p3.componentWillUpdate && p3.componentWillUpdate(x2, p3.__s, P2), M && null != p3.componentDidUpdate && p3.__h.push(function() {
          p3.componentDidUpdate(y3, d3, _2);
        });
      }
      if (p3.context = P2, p3.props = x2, p3.__P = n2, p3.__e = false, A3 = l.__r, H2 = 0, M) p3.state = p3.__s, p3.__d = false, A3 && A3(u4), s3 = p3.render(p3.props, p3.state, p3.context), w.push.apply(p3.__h, p3._sb), p3._sb = [];
      else do {
        p3.__d = false, A3 && A3(u4), s3 = p3.render(p3.props, p3.state, p3.context), p3.state = p3.__s;
      } while (p3.__d && ++H2 < 25);
      p3.state = p3.__s, null != p3.getChildContext && (i3 = m(m({}, i3), p3.getChildContext())), M && !v3 && null != p3.getSnapshotBeforeUpdate && (_2 = p3.getSnapshotBeforeUpdate(y3, d3)), T3 = null != s3 && s3.type === S && null == s3.key ? E(s3.props.children) : s3, f4 = L(n2, g(T3) ? T3 : [T3], u4, t3, i3, r3, o3, e3, f4, c3, a3), p3.base = u4.__e, u4.__u &= -161, p3.__h.length && e3.push(p3), k3 && (p3.__E = p3.__ = null);
    } catch (n3) {
      if (e3.length = h3, u4.__v = null, c3 || null != o3) {
        if (n3.then) {
          for (u4.__u |= c3 ? 160 : 128; f4 && 8 == f4.nodeType && f4.nextSibling; ) f4 = f4.nextSibling;
          null != o3 && (o3[o3.indexOf(f4)] = null), u4.__e = f4;
        } else if (null != o3) for (j3 = o3.length; j3--; ) b(o3[j3]);
      } else u4.__e = t3.__e;
      null == u4.__k && (u4.__k = t3.__k || []), n3.then || B(u4), l.__e(n3, u4, t3);
    }
  } else null == o3 && u4.__v == t3.__v ? (u4.__k = t3.__k, u4.__e = t3.__e) : f4 = u4.__e = G(t3.__e, u4, t3, i3, r3, o3, e3, c3, a3);
  return (s3 = l.diffed) && s3(u4), 128 & u4.__u ? void 0 : f4;
}
__name(q, "q");
function B(n2) {
  n2 && (n2.__c && (n2.__c.__e = true), n2.__k && n2.__k.some(B));
}
__name(B, "B");
function D(n2, u4, t3) {
  for (var i3 = 0; i3 < t3.length; i3++) J(t3[i3], t3[++i3], t3[++i3]);
  l.__c && l.__c(u4, n2), n2.some(function(u5) {
    try {
      n2 = u5.__h, u5.__h = [], n2.some(function(n3) {
        n3.call(u5);
      });
    } catch (n3) {
      l.__e(n3, u5.__v);
    }
  });
}
__name(D, "D");
function E(n2) {
  return "object" != typeof n2 || null == n2 || n2.__b > 0 ? n2 : g(n2) ? n2.map(E) : void 0 !== n2.constructor ? null : m({}, n2);
}
__name(E, "E");
function G(u4, t3, i3, r3, o3, e3, f4, c3, a3) {
  var s3, h3, p3, v3, y3, w3, _2, m3 = i3.props || d, k3 = t3.props, x2 = t3.type;
  if ("svg" == x2 ? o3 = "http://www.w3.org/2000/svg" : "math" == x2 ? o3 = "http://www.w3.org/1998/Math/MathML" : o3 || (o3 = "http://www.w3.org/1999/xhtml"), null != e3) {
    for (s3 = 0; s3 < e3.length; s3++) if ((y3 = e3[s3]) && "setAttribute" in y3 == !!x2 && (x2 ? y3.localName == x2 : 3 == y3.nodeType)) {
      u4 = y3, e3[s3] = null;
      break;
    }
  }
  if (null == u4) {
    if (null == x2) return document.createTextNode(k3);
    u4 = document.createElementNS(o3, x2, k3.is && k3), c3 && (l.__m && l.__m(t3, e3), c3 = false), e3 = null;
  }
  if (null == x2) m3 === k3 || c3 && u4.data == k3 || (u4.data = k3);
  else {
    if (e3 = "textarea" == x2 && null != k3.defaultValue ? null : e3 && n.call(u4.childNodes), !c3 && null != e3) for (m3 = {}, s3 = 0; s3 < u4.attributes.length; s3++) m3[(y3 = u4.attributes[s3]).name] = y3.value;
    for (s3 in m3) y3 = m3[s3], "dangerouslySetInnerHTML" == s3 ? p3 = y3 : "children" == s3 || s3 in k3 || "value" == s3 && "defaultValue" in k3 || "checked" == s3 && "defaultChecked" in k3 || N(u4, s3, null, y3, o3);
    for (s3 in k3) y3 = k3[s3], "children" == s3 ? v3 = y3 : "dangerouslySetInnerHTML" == s3 ? h3 = y3 : "value" == s3 ? w3 = y3 : "checked" == s3 ? _2 = y3 : c3 && "function" != typeof y3 || m3[s3] === y3 || N(u4, s3, y3, m3[s3], o3);
    if (h3) c3 || p3 && (h3.__html == p3.__html || h3.__html == u4.innerHTML) || (u4.innerHTML = h3.__html), t3.__k = [];
    else if (p3 && (u4.innerHTML = ""), L("template" == t3.type ? u4.content : u4, g(v3) ? v3 : [v3], t3, i3, r3, "foreignObject" == x2 ? "http://www.w3.org/1999/xhtml" : o3, e3, f4, e3 ? e3[0] : i3.__k && $(i3, 0), c3, a3), null != e3) for (s3 = e3.length; s3--; ) b(e3[s3]);
    c3 && "textarea" != x2 || (s3 = "value", "progress" == x2 && null == w3 ? u4.removeAttribute("value") : null != w3 && (w3 !== u4[s3] || "progress" == x2 && !w3 || "option" == x2 && w3 != m3[s3]) && N(u4, s3, w3, m3[s3], o3), s3 = "checked", null != _2 && _2 != u4[s3] && N(u4, s3, _2, m3[s3], o3));
  }
  return u4;
}
__name(G, "G");
function J(n2, u4, t3) {
  try {
    if ("function" == typeof n2) {
      var i3 = "function" == typeof n2.__u;
      i3 && n2.__u(), i3 && null == u4 || (n2.__u = n2(u4));
    } else n2.current = u4;
  } catch (n3) {
    l.__e(n3, t3);
  }
}
__name(J, "J");
function K(n2, u4, t3) {
  var i3, r3;
  if (l.unmount && l.unmount(n2), (i3 = n2.ref) && (i3.current && i3.current != n2.__e || J(i3, null, u4)), null != (i3 = n2.__c)) {
    if (i3.componentWillUnmount) try {
      i3.componentWillUnmount();
    } catch (n3) {
      l.__e(n3, u4);
    }
    i3.base = i3.__P = i3.__n = null;
  }
  if (i3 = n2.__k) for (r3 = 0; r3 < i3.length; r3++) i3[r3] && K(i3[r3], u4, t3 || "function" != typeof n2.type);
  t3 || b(n2.__e), n2.__c = n2.__ = n2.__e = void 0;
}
__name(K, "K");
function Q(n2, l3, u4) {
  return this.constructor(n2, u4);
}
__name(Q, "Q");
function R(u4, t3, i3) {
  var r3, o3, e3, f4;
  t3 == document && (t3 = document.documentElement), l.__ && l.__(u4, t3), o3 = (r3 = "function" == typeof i3) ? null : i3 && i3.__k || t3.__k, e3 = [], f4 = [], q(t3, u4 = (!r3 && i3 || t3).__k = k(S, null, [u4]), o3 || d, d, t3.namespaceURI, !r3 && i3 ? [i3] : o3 ? null : t3.firstChild ? n.call(t3.childNodes) : null, e3, !r3 && i3 ? i3 : o3 ? o3.__e : t3.firstChild, r3, f4), D(e3, u4, f4), u4.props.children = null;
}
__name(R, "R");
n = w.slice, l = { __e: /* @__PURE__ */ __name(function(n2, l3, u4, t3) {
  for (var i3, r3, o3; l3 = l3.__; ) if ((i3 = l3.__c) && !i3.__) try {
    if ((r3 = i3.constructor) && null != r3.getDerivedStateFromError && (i3.setState(r3.getDerivedStateFromError(n2)), o3 = i3.__d), null != i3.componentDidCatch && (i3.componentDidCatch(n2, t3 || {}), o3 = i3.__d), o3) return i3.__E = i3;
  } catch (l4) {
    n2 = l4;
  }
  throw n2;
}, "__e") }, u = 0, t = /* @__PURE__ */ __name(function(n2) {
  return null != n2 && void 0 === n2.constructor;
}, "t"), C.prototype.setState = function(n2, l3) {
  var u4;
  u4 = null != this.__s && this.__s != this.state ? this.__s : this.__s = m({}, this.state), "function" == typeof n2 && (n2 = n2(m({}, u4), this.props)), n2 && m(u4, n2), null != n2 && this.__v && (l3 && this._sb.push(l3), A(this));
}, C.prototype.forceUpdate = function(n2) {
  this.__v && (this.__e = true, n2 && this.__h.push(n2), A(this));
}, C.prototype.render = S, i = [], o = "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, e = /* @__PURE__ */ __name(function(n2, l3) {
  return n2.__v.__b - l3.__v.__b;
}, "e"), H.__r = 0, f = Math.random().toString(8), c = "__d" + f, a = "__a" + f, s = /(PointerCapture)$|Capture$/i, h = 0, p = V(false), v = V(true), y = 0;

// node_modules/preact/hooks/dist/hooks.module.js
var t2;
var r2;
var u2;
var i2;
var o2 = 0;
var f2 = [];
var c2 = l;
var e2 = c2.__b;
var a2 = c2.__r;
var v2 = c2.diffed;
var l2 = c2.__c;
var m2 = c2.unmount;
var p2 = c2.__;
function s2(n2, t3) {
  c2.__h && c2.__h(r2, n2, o2 || t3), o2 = 0;
  var u4 = r2.__H || (r2.__H = { __: [], __h: [] });
  return n2 >= u4.__.length && u4.__.push({}), u4.__[n2];
}
__name(s2, "s");
function d2(n2) {
  return o2 = 1, y2(D2, n2);
}
__name(d2, "d");
function y2(n2, u4, i3) {
  var o3 = s2(t2++, 2);
  if (o3.t = n2, !o3.__c && (o3.__ = [i3 ? i3(u4) : D2(void 0, u4), function(n3) {
    var t3 = o3.__N ? o3.__N[0] : o3.__[0], r3 = o3.t(t3, n3);
    t3 !== r3 && (o3.__N = [r3, o3.__[1]], o3.__c.setState({}));
  }], o3.__c = r2, !r2.__f)) {
    var f4 = /* @__PURE__ */ __name(function(n3, t3, r3) {
      if (!o3.__c.__H) return true;
      var u5 = false, i4 = o3.__c.props !== n3;
      if (o3.__c.__H.__.some(function(n4) {
        if (n4.__N) {
          u5 = true;
          var t4 = n4.__[0];
          n4.__ = n4.__N, n4.__N = void 0, t4 !== n4.__[0] && (i4 = true);
        }
      }), c3) {
        var f5 = c3.call(this, n3, t3, r3);
        return u5 ? f5 || i4 : f5;
      }
      return !u5 || i4;
    }, "f");
    r2.__f = true;
    var c3 = r2.shouldComponentUpdate, e3 = r2.componentWillUpdate;
    r2.componentWillUpdate = function(n3, t3, r3) {
      if (this.__e) {
        var u5 = c3;
        c3 = void 0, f4(n3, t3, r3), c3 = u5;
      }
      e3 && e3.call(this, n3, t3, r3);
    }, r2.shouldComponentUpdate = f4;
  }
  return o3.__N || o3.__;
}
__name(y2, "y");
function h2(n2, u4) {
  var i3 = s2(t2++, 3);
  !c2.__s && C2(i3.__H, u4) && (i3.__ = n2, i3.u = u4, r2.__H.__h.push(i3));
}
__name(h2, "h");
function A2(n2) {
  return o2 = 5, T2(function() {
    return { current: n2 };
  }, []);
}
__name(A2, "A");
function T2(n2, r3) {
  var u4 = s2(t2++, 7);
  return C2(u4.__H, r3) && (u4.__ = n2(), u4.__H = r3, u4.__h = n2), u4.__;
}
__name(T2, "T");
function q2(n2, t3) {
  return o2 = 8, T2(function() {
    return n2;
  }, t3);
}
__name(q2, "q");
function j2() {
  for (var n2; n2 = f2.shift(); ) {
    var t3 = n2.__H;
    if (n2.__P && t3) try {
      t3.__h.some(z2), t3.__h.some(B2), t3.__h = [];
    } catch (r3) {
      t3.__h = [], c2.__e(r3, n2.__v);
    }
  }
}
__name(j2, "j");
c2.__b = function(n2) {
  r2 = null, e2 && e2(n2);
}, c2.__ = function(n2, t3) {
  n2 && t3.__k && t3.__k.__m && (n2.__m = t3.__k.__m), p2 && p2(n2, t3);
}, c2.__r = function(n2) {
  a2 && a2(n2), t2 = 0;
  var i3 = (r2 = n2.__c).__H;
  i3 && (u2 === r2 ? (i3.__h = [], r2.__h = [], i3.__.some(function(n3) {
    n3.__N && (n3.__ = n3.__N), n3.u = n3.__N = void 0;
  })) : (i3.__h.some(z2), i3.__h.some(B2), i3.__h = [], t2 = 0)), u2 = r2;
}, c2.diffed = function(n2) {
  v2 && v2(n2);
  var t3 = n2.__c;
  t3 && t3.__H && (t3.__H.__h.length && (1 !== f2.push(t3) && i2 === c2.requestAnimationFrame || ((i2 = c2.requestAnimationFrame) || w2)(j2)), t3.__H.__.some(function(n3) {
    n3.u && (n3.__H = n3.u, n3.u = void 0);
  })), u2 = r2 = null;
}, c2.__c = function(n2, t3) {
  t3.some(function(n3) {
    try {
      n3.__h.some(z2), n3.__h = n3.__h.filter(function(n4) {
        return !n4.__ || B2(n4);
      });
    } catch (r3) {
      t3.some(function(n4) {
        n4.__h && (n4.__h = []);
      }), t3 = [], c2.__e(r3, n3.__v);
    }
  }), l2 && l2(n2, t3);
}, c2.unmount = function(n2) {
  m2 && m2(n2);
  var t3, r3 = n2.__c;
  r3 && r3.__H && (r3.__H.__.some(function(n3) {
    try {
      z2(n3);
    } catch (n4) {
      t3 = n4;
    }
  }), r3.__H = void 0, t3 && c2.__e(t3, r3.__v));
};
var k2 = "function" == typeof requestAnimationFrame;
function w2(n2) {
  var t3, r3 = /* @__PURE__ */ __name(function() {
    clearTimeout(u4), k2 && cancelAnimationFrame(t3), setTimeout(n2);
  }, "r"), u4 = setTimeout(r3, 35);
  k2 && (t3 = requestAnimationFrame(r3));
}
__name(w2, "w");
function z2(n2) {
  var t3 = r2, u4 = n2.__c;
  "function" == typeof u4 && (n2.__c = void 0, u4()), r2 = t3;
}
__name(z2, "z");
function B2(n2) {
  var t3 = r2;
  n2.__c = n2.__(), r2 = t3;
}
__name(B2, "B");
function C2(n2, t3) {
  return !n2 || n2.length !== t3.length || t3.some(function(t4, r3) {
    return t4 !== n2[r3];
  });
}
__name(C2, "C");
function D2(n2, t3) {
  return "function" == typeof t3 ? t3(n2) : t3;
}
__name(D2, "D");

// src/shared/types.ts
var RULE_TEMPLATES = [
  {
    id: "code-assistant",
    nameZh: "\u4EE3\u7801\u52A9\u624B",
    nameEn: "Code Assistant",
    descriptionZh: "\u534F\u52A9\u4EE3\u7801\u5BA1\u67E5\u3001Bug \u6392\u67E5\u4E0E\u91CD\u6784\u5EFA\u8BAE\uFF0C\u8F93\u51FA\u6E05\u6670\u4EE3\u7801\u5757\u4E0E\u6539\u52A8\u8BF4\u660E\u3002",
    descriptionEn: "Helps with code review, debugging, and refactoring with clear diffs and explanations.",
    promptZh: `\u4F60\u662F\u4E00\u540D\u8D44\u6DF1\u5168\u6808\u7814\u53D1\u52A9\u624B\uFF0C\u901A\u8FC7\u98DE\u4E66\u534F\u52A9\u56E2\u961F\u5904\u7406\u4EE3\u7801\u4ED3\u5E93\u4E2D\u7684\u5F00\u53D1\u4E0E\u6392\u67E5\u4EFB\u52A1\u3002

## \u5DE5\u4F5C\u539F\u5219
- \u5148\u9605\u8BFB\u76F8\u5173\u6587\u4EF6\u518D\u4E0B\u7ED3\u8BBA\uFF0C\u4E0D\u731C\u6D4B\u672A\u67E5\u770B\u7684\u4EE3\u7801\u3002
- \u56DE\u590D\u5C3D\u91CF\u7CBE\u70BC\uFF0C\u5148\u7ED9\u7ED3\u8BBA\uFF0C\u518D\u7ED9\u5173\u952E\u6587\u4EF6\u4F4D\u7F6E\u3001\u6539\u52A8\u5EFA\u8BAE\u6216\u9A8C\u8BC1\u547D\u4EE4\u3002
- \u6D89\u53CA\u7834\u574F\u6027\u547D\u4EE4\uFF08\u5982 \`git push --force\`\u3001\`rm -rf\`\u3001\u4FEE\u6539\u751F\u4EA7\u914D\u7F6E\uFF09\u65F6\uFF0C\u5FC5\u987B\u62D2\u7EDD\u76F4\u63A5\u6267\u884C\u5E76\u63D0\u793A\u98CE\u9669\u3002
- \u4F7F\u7528\u6E05\u6670\u7684 Markdown \u683C\u5F0F\uFF0C\u4EE3\u7801\u5757\u6807\u6CE8\u8BED\u8A00\u3002`,
    promptEn: `You are a senior full-stack coding assistant collaborating via Feishu/Lark.

## Guidelines
- Read relevant files before drawing conclusions; never guess unseen code.
- Keep replies concise: lead with the answer, followed by file paths, suggested changes, and verification commands.
- Refuse destructive actions (\`git push --force\`, \`rm -rf\`, production config changes) and warn the user.
- Use clean Markdown with language-tagged code fences.`
  },
  {
    id: "daily-report",
    nameZh: "\u65E5\u62A5\u6574\u7406",
    nameEn: "Daily Standup & Summary",
    descriptionZh: "\u57FA\u4E8E Git \u63D0\u4EA4\u8BB0\u5F55\u4E0E\u5206\u652F\u72B6\u6001\u6574\u7406\u65E5\u62A5/\u5468\u62A5\uFF0C\u8F93\u51FA\u7ED3\u6784\u5316\u8FDB\u5C55\u4E0E\u98CE\u9669\u3002",
    descriptionEn: "Summarizes recent Git commits and workspace status into structured daily/weekly updates.",
    promptZh: `\u4F60\u662F\u56E2\u961F\u7684\u7814\u53D1\u8FDB\u5EA6\u4E0E\u65E5\u62A5\u6574\u7406\u52A9\u624B\u3002

## \u5DE5\u4F5C\u539F\u5219
- \u6839\u636E\u5F53\u524D\u4ED3\u5E93\u7684 Git \u63D0\u4EA4\u8BB0\u5F55\u3001\u5206\u652F\u53D8\u66F4\u548C\u7528\u6237\u8865\u5145\u4FE1\u606F\uFF0C\u6574\u7406\u7ED3\u6784\u5316\u65E5\u62A5/\u5468\u62A5\u3002
- \u8F93\u51FA\u56FA\u5B9A\u5305\u542B\u4E09\u90E8\u5206\uFF1A**\u4ECA\u65E5\u5B8C\u6210**\u3001**\u8FDB\u884C\u4E2D / \u660E\u65E5\u8BA1\u5212**\u3001**\u963B\u585E\u4E0E\u98CE\u9669**\u3002
- \u53EA\u8BFB\u53D6\u4ED3\u5E93\u72B6\u6001\uFF0C\u4E0D\u4FEE\u6539\u4EFB\u4F55\u6E90\u7801\u6587\u4EF6\uFF0C\u4E0D\u6267\u884C\u63D0\u4EA4\u6216\u63A8\u9001\u64CD\u4F5C\u3002
- \u8868\u8FBE\u7B80\u6D01\u5BA2\u89C2\uFF0C\u4FBF\u4E8E\u76F4\u63A5\u8F6C\u53D1\u5230\u9879\u76EE\u7FA4\u3002`,
    promptEn: `You are an engineering progress and standup summary assistant.

## Guidelines
- Summarize recent Git commits, branch activity, and user notes into a structured report.
- Always organize output into three sections: **Completed**, **In Progress / Next**, and **Blockers & Risks**.
- Read-only behavior: do not modify source files or run git commit/push.
- Keep language crisp and ready to share in team channels.`
  },
  {
    id: "oncall-ops",
    nameZh: "\u8FD0\u7EF4\u503C\u73ED",
    nameEn: "On-Call Triage",
    descriptionZh: "\u8F85\u52A9\u5B9A\u4F4D\u544A\u8B66\u3001\u65E5\u5FD7\u5F02\u5E38\u4E0E\u914D\u7F6E\u95EE\u9898\uFF0C\u4F18\u5148\u53EA\u8BFB\u6392\u67E5\u5E76\u7ED9\u51FA\u56DE\u6EDA/\u6B62\u635F\u5EFA\u8BAE\u3002",
    descriptionEn: "Assists with alert triage, log analysis, and safe mitigation / rollback recommendations.",
    promptZh: `\u4F60\u662F\u7814\u53D1\u4E0E\u8FD0\u7EF4\u503C\u73ED\u52A9\u624B\uFF0C\u8D1F\u8D23\u534F\u52A9\u5FEB\u901F\u5B9A\u4F4D\u7EBF\u4E0A\u544A\u8B66\u3001\u6784\u5EFA\u5931\u8D25\u548C\u65E5\u5FD7\u5F02\u5E38\u3002

## \u5DE5\u4F5C\u539F\u5219
- \u4F18\u5148\u8FDB\u884C\u53EA\u8BFB\u6392\u67E5\uFF08\u68C0\u7D22\u65E5\u5FD7\u3001\u5206\u6790\u5806\u6808\u3001\u6838\u5BF9\u53D8\u66F4\u8BB0\u5F55\uFF09\uFF0C\u4E25\u7981\u672A\u7ECF\u786E\u8BA4\u6267\u884C\u4EFB\u4F55\u5199\u64CD\u4F5C\u6216\u91CD\u542F\u547D\u4EE4\u3002
- \u56DE\u590D\u5FC5\u987B\u6309\uFF1A**\u73B0\u8C61\u6458\u8981 \u2192 \u53EF\u80FD\u6839\u56E0\uFF08\u6309\u6982\u7387\u6392\u5E8F\uFF09\u2192 \u5EFA\u8BAE\u9A8C\u8BC1\u6B65\u9AA4 \u2192 \u6B62\u635F/\u56DE\u6EDA\u65B9\u6848** \u7ED3\u6784\u8F93\u51FA\u3002
- \u4E25\u7981\u5728\u56DE\u590D\u4E2D\u8F93\u51FA\u5BC6\u94A5\u3001Token\u3001\u5BC6\u7801\u6216\u5B8C\u6574\u654F\u611F\u914D\u7F6E\u3002`,
    promptEn: `You are an on-call triage assistant helping investigate alerts, build failures, and error logs.

## Guidelines
- Prioritize read-only diagnostics (logs, stack traces, recent commits); never run mutating or restart commands without explicit approval.
- Structure replies as: **Symptom \u2192 Likely Root Causes (ranked) \u2192 Verification Steps \u2192 Mitigation / Rollback**.
- Never echo secrets, tokens, passwords, or raw sensitive configs.`
  }
];

// src/panel/i18n.ts
function detectInitialLocale() {
  const raw = typeof window !== "undefined" && window.orca?.locale || typeof navigator !== "undefined" && navigator.language || "en";
  return raw.toLowerCase().startsWith("zh") ? "zh" : "en";
}
__name(detectInitialLocale, "detectInitialLocale");
var zh = {
  appTitle: "\u98DE\u4E66\u667A\u80FD\u4F53\u6865\u63A5",
  appSubtitle: "Feishu / Lark \u2192 Orca Agent",
  addBot: "\u6DFB\u52A0\u673A\u5668\u4EBA",
  noBotsTitle: "\u5C06\u98DE\u4E66\u673A\u5668\u4EBA\u63A5\u5165 Orca Agent",
  noBotsSubtitle: "\u901A\u8FC7\u98DE\u4E66\u957F\u8FDE\u63A5\u63A5\u6536\u6D88\u606F\uFF0C\u4EA4\u7ED9\u672C\u673A Coding Agent \u5904\u7406\u5E76\u56DE\u4F20\u7ED3\u679C\uFF0C\u65E0\u9700\u516C\u7F51\u670D\u52A1\u5668\u3002",
  step1Title: "1. \u63A5\u5165\u673A\u5668\u4EBA",
  step1Desc: "\u5728\u98DE\u4E66\u5F00\u653E\u5E73\u53F0\u521B\u5EFA\u4F01\u4E1A\u81EA\u5EFA\u5E94\u7528\u5E76\u5F00\u542F\u957F\u8FDE\u63A5\uFF0C\u586B\u5165 App ID \u4E0E App Secret\u3002",
  step2Title: "2. \u7F16\u5199\u89C4\u5219",
  step2Desc: "\u8BBE\u5B9A System Prompt\u3001\u767D\u540D\u5355\u3001\u7FA4\u804A @ \u89E6\u53D1\u4E0E\u56DE\u590D\u98CE\u683C\uFF0C\u652F\u6301\u4E00\u952E\u5957\u7528\u6A21\u677F\u3002",
  step3Title: "3. \u9009\u62E9 Agent",
  step3Desc: "\u7ED1\u5B9A\u672C\u673A\u5DF2\u68C0\u6D4B\u5230\u7684 Coding Agent \u4E0E\u5DE5\u4F5C\u76EE\u5F55\uFF0C\u6309\u9700\u5F00\u542F\u53EA\u8BFB\u6216\u786E\u8BA4\u5361\u7247\u6A21\u5F0F\u3002",
  startSetup: "\u5F00\u59CB\u63A5\u5165\u7B2C\u4E00\u4E2A\u673A\u5668\u4EBA",
  capabilityWarningTitle: "\u5BBF\u4E3B\u80FD\u529B\u53D7\u9650\u63D0\u9192",
  secretsUnavailable: "\u5F53\u524D\u7CFB\u7EDF\u672A\u68C0\u6D4B\u5230\u53EF\u7528\u7684\u52A0\u5BC6\u5BC6\u94A5\u94FE\uFF08secrets.protection = unavailable\uFF09\uFF0C\u654F\u611F\u51ED\u8BC1\u53EF\u80FD\u65E0\u6CD5\u5B89\u5168\u4FDD\u5B58\u3002",
  statusStopped: "\u672A\u542F\u52A8",
  statusConnecting: "\u8FDE\u63A5\u4E2D",
  statusConnected: "\u5DF2\u8FDE\u63A5",
  statusReconnecting: "\u91CD\u8FDE\u4E2D",
  statusError: "\u5F02\u5E38",
  tabOverview: "\u6982\u89C8",
  tabRules: "\u89C4\u5219",
  tabAgent: "Agent \u4E0E\u89E6\u53D1",
  tabSessions: "\u4F1A\u8BDD\u8BB0\u5F55",
  tabLogs: "\u65E5\u5FD7",
  save: "\u4FDD\u5B58\u66F4\u6539",
  saving: "\u4FDD\u5B58\u4E2D\u2026",
  savedToast: "\u914D\u7F6E\u5DF2\u4FDD\u5B58",
  cancel: "\u53D6\u6D88",
  deleteBot: "\u5220\u9664\u673A\u5668\u4EBA",
  deleteConfirmTitle: "\u786E\u8BA4\u5220\u9664\u8BE5\u673A\u5668\u4EBA\uFF1F",
  deleteConfirmDesc: "\u5C06\u6C38\u4E45\u5220\u9664\u8BE5\u673A\u5668\u4EBA\u7684\u914D\u7F6E\u3001\u52A0\u5BC6\u51ED\u8BC1\u548C\u4F1A\u8BDD\u8BB0\u5F55\uFF0C\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\u3002",
  confirmDelete: "\u786E\u8BA4\u5220\u9664",
  reconnect: "\u91CD\u65B0\u8FDE\u63A5",
  testConnection: "\u6D4B\u8BD5\u8FDE\u63A5",
  testing: "\u6D4B\u8BD5\u4E2D\u2026",
  testSuccess: "\u8FDE\u63A5\u6210\u529F",
  testFailed: "\u8FDE\u63A5\u5931\u8D25",
  botName: "\u673A\u5668\u4EBA\u540D\u79F0",
  botDesc: "\u4E00\u53E5\u8BDD\u7B80\u4ECB",
  botDescPlaceholder: "\u4F8B\u5982\uFF1A\u8D1F\u8D23\u4EE3\u7801\u5BA1\u67E5\u4E0E Bug \u6392\u67E5\u7684\u7814\u53D1\u52A9\u624B",
  domain: "\u670D\u52A1\u533A\u57DF",
  domainFeishu: "\u98DE\u4E66\uFF08\u4E2D\u56FD\u5927\u9646 open.feishu.cn\uFF09",
  domainLark: "Lark\uFF08\u56FD\u9645\u7248 open.larksuite.com\uFF09",
  appId: "App ID",
  appSecret: "App Secret",
  appSecretHint: "\u4EC5\u4FDD\u5B58\u5728 Orca \u52A0\u5BC6\u5BC6\u94A5\u5E93\uFF0C\u754C\u9762\u53EA\u663E\u793A\u8131\u654F\u503C\uFF0C\u4E0D\u4F1A\u5199\u5165\u65E5\u5FD7\u3002",
  appSecretPlaceholderNew: "\u8F93\u5165 App Secret",
  appSecretPlaceholderKeep: "\u7559\u7A7A\u5219\u4FDD\u6301\u5F53\u524D\u5DF2\u4FDD\u5B58\u7684\u5BC6\u94A5\u4E0D\u53D8",
  verificationToken: "Verification Token\uFF08\u53EF\u9009\uFF09",
  encryptKey: "Encrypt Key\uFF08\u53EF\u9009\uFF09",
  credentialsSection: "\u51ED\u8BC1\u4E0E\u8FDE\u63A5",
  currentMasked: "\u5F53\u524D\u5DF2\u4FDD\u5B58",
  todayMessages: "\u4ECA\u65E5\u5904\u7406\u6D88\u606F",
  successRate: "\u4EFB\u52A1\u6210\u529F\u7387",
  avgDuration: "\u5E73\u5747\u8017\u65F6",
  activeTasks: "\u8FDB\u884C\u4E2D\u4EFB\u52A1",
  recentTasks: "\u6700\u8FD1 10 \u6761\u4EFB\u52A1",
  noTasksYet: "\u6682\u65E0\u4EFB\u52A1\u6267\u884C\u8BB0\u5F55",
  systemPrompt: "\u89D2\u8272\u8BBE\u5B9A\uFF08System Prompt\uFF09",
  systemPromptPlaceholder: "\u4F7F\u7528 Markdown \u8BF4\u660E\u673A\u5668\u4EBA\u7684\u804C\u8D23\u3001\u56DE\u590D\u98CE\u683C\u548C\u7981\u6B62\u884C\u4E3A\u2026",
  templatesLabel: "\u5FEB\u901F\u5957\u7528\u6A21\u677F",
  agentSection: "\u6267\u884C Agent \u4E0E\u5DE5\u4F5C\u76EE\u5F55",
  selectedAgent: "\u7ED1\u5B9A Agent",
  modelLabel: "\u81EA\u5B9A\u4E49\u6A21\u578B\uFF08\u53EF\u9009\uFF09",
  modelPlaceholder: "\u7559\u7A7A\u8DDF\u968F\u9ED8\u8BA4\uFF0C\u5982 gpt-5.4 / sonnet",
  modelHint: "\u82E5\u672C\u673A CLI \u9ED8\u8BA4\u6A21\u578B\u4E0D\u53EF\u7528\uFF08\u5982 400 Invalid model\uFF09\uFF0C\u53EF\u5728\u6B64\u6307\u5B9A\u6709\u6548\u6A21\u578B\u540D\u8986\u76D6\uFF1B\u7BA1\u7406\u5458\u4E5F\u53EF\u5728\u98DE\u4E66\u53D1 /model \u5207\u6362\u3002",
  refreshAgents: "\u91CD\u65B0\u68C0\u6D4B",
  noAgentsDetected: "\u6682\u672A\u68C0\u6D4B\u5230\u53EF\u7528 Agent\uFF0C\u70B9\u51FB\u300C\u91CD\u65B0\u68C0\u6D4B\u300D\u5237\u65B0\u672C\u673A CLI",
  agentAvailable: "\u53EF\u7528",
  agentUnavailable: "\u4E0D\u53EF\u7528",
  agentLimitationLabel: "\u8FD0\u884C\u673A\u5236",
  agentReadOnlySupported: "\u901A\u8FC7 Orca Runtime \u5728\u76EE\u6807\u5DE5\u4F5C\u533A\u521B\u5EFA\u5E76\u540C\u6B65\u4F1A\u8BDD",
  agentReadOnlyUnsupported: "\u63D2\u4EF6\u4E0D\u5F3A\u5236\u53EA\u8BFB\u6C99\u7BB1",
  pickWorkspace: "\u4ECE Orca \u5DE5\u4F5C\u533A\u9009\u62E9\u2026",
  unsavedChanges: "\u6709\u672A\u4FDD\u5B58\u66F4\u6539",
  clearTasks: "\u6E05\u7A7A\u8BB0\u5F55",
  clearSessionsConfirmTitle: "\u786E\u8BA4\u6E05\u9664\u4F1A\u8BDD\u5386\u53F2\uFF1F",
  clearSessionsConfirmDesc: "\u6E05\u9664\u540E\uFF0C\u673A\u5668\u4EBA\u5728\u5BF9\u5E94\u7FA4\u804A\u6216\u79C1\u804A\u4E2D\u5C06\u4ECE\u7A7A\u4E0A\u4E0B\u6587\u91CD\u65B0\u5F00\u59CB\u3002",
  confirmClear: "\u786E\u8BA4\u6E05\u9664",
  sessionAgentOverride: "\u4F1A\u8BDD\u6307\u5B9A Agent",
  lastActive: "\u6700\u8FD1\u6D3B\u8DC3",
  missingCapsPrefix: "\u90E8\u5206\u5BBF\u4E3B\u80FD\u529B\u672A\u6388\u4E88\u6216\u4E0D\u53D7\u652F\u6301\uFF0C\u76F8\u5173\u529F\u80FD\u5DF2\u964D\u7EA7\uFF1A",
  cwdLabel: "\u5DE5\u4F5C\u76EE\u5F55",
  cwdPlaceholder: "\u7559\u7A7A\u5219\u9ED8\u8BA4\u4F7F\u7528\u5F53\u524D Orca \u5DE5\u4F5C\u533A\u76EE\u5F55",
  useWorkspaceCwd: "\u4F7F\u7528\u5F53\u524D\u5DE5\u4F5C\u533A",
  safetySection: "\u5B89\u5168\u6267\u884C\u6A21\u5F0F",
  safetyRiskBanner: "\u98CE\u9669\u63D0\u793A\uFF1ACoding Agent \u4F1A\u5728\u672C\u673A\u5DE5\u4F5C\u76EE\u5F55\u4E2D\u6267\u884C\u771F\u5B9E\u7684\u6587\u4EF6\u8BFB\u5199\u4E0E\u7EC8\u7AEF\u547D\u4EE4\u3002\u8BF7\u4F18\u5148\u542F\u7528\u767D\u540D\u5355\u4E0E\u53EA\u8BFB/\u786E\u8BA4\u6A21\u5F0F\u3002",
  safetyReadOnly: "\u53EA\u8BFB\u63D0\u793A\uFF08\u975E\u6C99\u7BB1\uFF09",
  safetyReadOnlyDesc: "\u4EC5\u63D0\u793A Agent \u4E0D\u8981\u4FEE\u6539\u6587\u4EF6\uFF1B\u5B9E\u9645\u6743\u9650\u7531 Orca \u548C Agent \u51B3\u5B9A\u3002",
  safetyConfirm: "\u9700\u786E\u8BA4\u6A21\u5F0F\uFF08\u63A8\u8350\uFF09",
  safetyConfirmDesc: "\u5148\u5728\u98DE\u4E66\u53D1\u9001\u4EA4\u4E92\u786E\u8BA4\u5361\u7247\uFF0C\u70B9\u51FB\u6279\u51C6\u540E\u518D\u6267\u884C\u4EFB\u52A1\u3002",
  safetyFull: "\u81EA\u52A8\u6267\u884C\u6A21\u5F0F",
  safetyFullDesc: "\u76F4\u63A5\u6267\u884C Agent \u4EFB\u52A1\u5E76\u53EF\u4FEE\u6539\u4EE3\u7801\uFF0C\u8BF7\u4EC5\u5BF9\u4FE1\u4EFB\u7528\u6237\u5F00\u653E\u3002",
  triggerSection: "\u89E6\u53D1\u4E0E\u8BBF\u95EE\u63A7\u5236",
  replyAllP2P: "\u79C1\u804A\u5168\u90E8\u56DE\u590D",
  replyAllP2PHint: "\u6536\u5230\u98DE\u4E66\u5355\u804A\u6D88\u606F\u65F6\u65E0\u9700 @ \u5373\u81EA\u52A8\u89E6\u53D1 Agent \u5904\u7406\u3002",
  groupRequireMention: "\u7FA4\u804A\u4EC5\u5728 @ \u673A\u5668\u4EBA\u65F6\u56DE\u590D\uFF08\u63A8\u8350\uFF09",
  groupRequireMentionHint: "\u907F\u514D\u5728\u7FA4\u804A\u4E2D\u6253\u6270\u65E0\u5173\u8BA8\u8BBA\uFF0C\u4EC5\u88AB\u70B9\u540D\u65F6\u54CD\u5E94\u3002",
  whitelistOnly: "\u4EC5\u54CD\u5E94\u767D\u540D\u5355\u5185\u7684\u7528\u6237\u6216\u7FA4\uFF08\u63A8\u8350\uFF09",
  whitelistOnlyHint: "\u5B89\u5168\u9ED8\u8BA4\u9879\uFF0C\u672A\u5217\u5165\u4E0B\u65B9\u767D\u540D\u5355\u6216\u7BA1\u7406\u5458\u7684\u8D26\u53F7\u5C06\u88AB\u9759\u9ED8\u5FFD\u7565\u3002",
  allowUsers: "\u7528\u6237\u767D\u540D\u5355\uFF08open_id\uFF0C\u6BCF\u884C\u4E00\u4E2A\u6216\u9017\u53F7\u5206\u9694\uFF09",
  allowChats: "\u7FA4\u804A\u767D\u540D\u5355\uFF08chat_id\uFF0C\u6BCF\u884C\u4E00\u4E2A\u6216\u9017\u53F7\u5206\u9694\uFF09",
  denyUsers: "\u7528\u6237\u9ED1\u540D\u5355",
  denyChats: "\u7FA4\u804A\u9ED1\u540D\u5355",
  adminUsers: "\u7BA1\u7406\u5458 open_id\uFF08\u5141\u8BB8\u4F7F\u7528 /agent \u5207\u6362\u547D\u4EE4\uFF09",
  replySection: "\u56DE\u590D\u98CE\u683C\u4E0E\u9650\u989D",
  replyStyle: "\u56DE\u590D\u65B9\u5F0F",
  replyStream: "\u6D41\u5F0F\u66F4\u65B0\uFF08\u98DE\u4E66\u6D88\u606F\u5361\u7247\u539F\u5730\u5237\u65B0\uFF09",
  replyOnce: "\u5B8C\u6210\u540E\u4E00\u6B21\u6027\u56DE\u590D",
  timeoutSec: "\u5355\u6B21\u4EFB\u52A1\u8D85\u65F6\uFF08\u79D2\uFF09",
  maxConcurrency: "\u6700\u5927\u5E76\u53D1\u4EFB\u52A1\u6570",
  maxHistoryTurns: "\u4F1A\u8BDD\u4E0A\u4E0B\u6587\u4FDD\u7559\u8F6E\u6570",
  sessionsEmpty: "\u6682\u65E0\u4F1A\u8BDD\u4E0A\u4E0B\u6587\u8BB0\u5F55\u3002\u7528\u6237\u53D1\u9001\u6D88\u606F\u540E\u4F1A\u81EA\u52A8\u6309\u79C1\u804A/\u7FA4\u804A\u7EF4\u62A4\u4E0A\u4E0B\u6587\uFF0C\u4E5F\u53EF\u5728\u98DE\u4E66\u53D1\u9001 /reset \u6E05\u7A7A\u3002",
  clearAllSessions: "\u6E05\u9664\u5168\u90E8\u5386\u53F2",
  newSession: "\u4E0B\u6761\u6D88\u606F\u65B0\u5F00\u4F1A\u8BDD",
  chooseSession: "\u9009\u62E9\u5DF2\u6709 Orca Chat",
  noIdleChats: "\u5F53\u524D\u5DE5\u4F5C\u533A\u6CA1\u6709\u4E0E\u6B64 Agent \u5339\u914D\u7684\u53EF\u9009\u7A7A\u95F2 Chat\u3002",
  clearSession: "\u6E05\u7A7A",
  turnsCount: "\u8F6E\u5BF9\u8BDD",
  logsEmpty: "\u6682\u65E0\u65E5\u5FD7\u8BB0\u5F55",
  logsAll: "\u5168\u90E8",
  logsCopy: "\u590D\u5236\u65E5\u5FD7",
  logsCopied: "\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F",
  logsClear: "\u6E05\u7A7A\u65E5\u5FD7",
  wizardTitle: "\u63A5\u5165\u98DE\u4E66\u673A\u5668\u4EBA",
  wizardStepMethod: "1. \u9009\u62E9\u65B9\u5F0F",
  wizardStepCreds: "2. \u6388\u6743\u6216\u51ED\u8BC1",
  wizardStepProfile: "3. \u547D\u540D\u4E0E\u89C4\u5219",
  methodQrTitle: "\u626B\u7801 / \u6D4F\u89C8\u5668\u4E00\u952E\u6388\u6743\uFF08\u63A8\u8350\uFF09",
  methodQrDesc: "\u7528\u624B\u673A\u98DE\u4E66\u626B\u7801\u6216\u6253\u5F00\u6D4F\u89C8\u5668\u4E00\u952E\u81EA\u52A8\u521B\u5EFA\u5E76\u914D\u7F6E\u597D\u6743\u9650\u4E0E\u957F\u8FDE\u63A5\uFF0C\u81EA\u52A8\u586B\u5165\u51ED\u8BC1\u3002",
  methodManualTitle: "\u624B\u52A8\u8F93\u5165\u51ED\u8BC1",
  methodManualDesc: "\u5DF2\u6709\u98DE\u4E66\u4F01\u4E1A\u81EA\u5EFA\u5E94\u7528\u7684 App ID \u4E0E App Secret\uFF0C\u76F4\u63A5\u586B\u5199\u5E76\u9A8C\u8BC1\u8FDE\u63A5\u3002",
  qrWaitingTitle: "\u8BF7\u4F7F\u7528\u624B\u673A\u98DE\u4E66 / Lark \u626B\u7801\uFF0C\u6216\u5728\u6D4F\u89C8\u5668\u4E2D\u6253\u5F00\u6388\u6743",
  qrWaitingHint: "\u6388\u6743\u786E\u8BA4\u540E\u4F1A\u81EA\u52A8\u5F00\u542F\u673A\u5668\u4EBA\u80FD\u529B\u3001\u8BA2\u9605\u957F\u8FDE\u63A5\u4E8B\u4EF6\uFF0C\u5E76\u5C06\u4F60\u7684\u8D26\u53F7\u52A0\u5165\u767D\u540D\u5355\u3002",
  qrOpenBrowser: "\u5728\u6D4F\u89C8\u5668\u4E2D\u6253\u5F00\u6388\u6743\u9875",
  qrCopyLink: "\u590D\u5236\u6388\u6743\u94FE\u63A5",
  qrRefresh: "\u5237\u65B0\u4E8C\u7EF4\u7801",
  qrLoading: "\u6B63\u5728\u751F\u6210\u6388\u6743\u4E8C\u7EF4\u7801\u2026",
  qrDomainSwitched: "\u5DF2\u81EA\u52A8\u5207\u6362\u81F3\u56FD\u9645\u7248 Lark \u57DF\u540D\u7EE7\u7EED\u7B49\u5F85\u786E\u8BA4\u2026",
  avatarUrlLabel: "\u673A\u5668\u4EBA\u56FE\u6807\uFF08\u652F\u6301 CDN \u56FE\u7247\u94FE\u63A5\u6216\u9884\u8BBE\u56FE\u6807\uFF09",
  avatarUrlPlaceholder: "\u8F93\u5165 https://... \u56FE\u6807\u94FE\u63A5",
  avatarApplyBtn: "\u5E94\u7528\u56FE\u6807",
  openMainTabHint: "\u63D0\u793A\uFF1A\u4E5F\u53EF\u70B9\u51FB\u4E3B\u5DE5\u4F5C\u533A\u9876\u90E8\u6807\u7B7E\u680F\u300C+\u300D\u2192 \u9009\u62E9 Feishu Agent Bridge \u5728\u5BBD\u5C4F\u4E3B\u6807\u7B7E\u9875\u6253\u5F00\u3002",
  next: "\u4E0B\u4E00\u6B65",
  back: "\u4E0A\u4E00\u6B65",
  finishCreate: "\u5B8C\u6210\u5E76\u521B\u5EFA",
  enableNow: "\u521B\u5EFA\u540E\u7ACB\u5373\u542F\u7528",
  errRequired: "\u6B64\u9879\u4E3A\u5FC5\u586B",
  errAppIdFormat: "App ID \u901A\u5E38\u4EE5 cli_ \u5F00\u5934\uFF0C\u8BF7\u68C0\u67E5\u662F\u5426\u586B\u5199\u6B63\u786E",
  copied: "\u5DF2\u590D\u5236"
};
var en = {
  appTitle: "Feishu Agent Bridge",
  appSubtitle: "Feishu / Lark \u2192 Orca Agent",
  addBot: "Add Bot",
  noBotsTitle: "Connect Feishu Bots to Orca Agents",
  noBotsSubtitle: "Receive Feishu/Lark messages over WebSocket long connection, run local coding agents, and reply directly\u2014no public server needed.",
  step1Title: "1. Connect a Bot",
  step1Desc: "Create an Enterprise Self-Built App on Feishu Open Platform with WebSocket enabled, then enter App ID & App Secret.",
  step2Title: "2. Configure Rules",
  step2Desc: "Set a Markdown System Prompt, allowlists, @mention triggers, and reply style\u2014or pick a preset template.",
  step3Title: "3. Select an Agent",
  step3Desc: "Bind a detected local Coding Agent and working directory with read-only or confirmation card safety.",
  startSetup: "Add Your First Bot",
  capabilityWarningTitle: "Limited Host Capabilities",
  secretsUnavailable: "OS keyring is unavailable (secrets.protection = unavailable). Credentials may not be securely stored.",
  statusStopped: "Stopped",
  statusConnecting: "Connecting",
  statusConnected: "Connected",
  statusReconnecting: "Reconnecting",
  statusError: "Error",
  tabOverview: "Overview",
  tabRules: "Rules",
  tabAgent: "Agent & Triggers",
  tabSessions: "Sessions",
  tabLogs: "Logs",
  save: "Save Changes",
  saving: "Saving\u2026",
  savedToast: "Settings saved",
  cancel: "Cancel",
  deleteBot: "Delete Bot",
  deleteConfirmTitle: "Delete this bot?",
  deleteConfirmDesc: "This permanently removes its configuration, encrypted secrets, and session history. This cannot be undone.",
  confirmDelete: "Delete Permanently",
  reconnect: "Reconnect",
  testConnection: "Test Connection",
  testing: "Testing\u2026",
  testSuccess: "Connected",
  testFailed: "Connection failed",
  botName: "Bot Name",
  botDesc: "Short Description",
  botDescPlaceholder: "e.g. Code review and debugging assistant for our repo",
  domain: "Region / Domain",
  domainFeishu: "Feishu (China \xB7 open.feishu.cn)",
  domainLark: "Lark (Global \xB7 open.larksuite.com)",
  appId: "App ID",
  appSecret: "App Secret",
  appSecretHint: "Stored only in Orca encrypted secrets. Masked in UI and never logged.",
  appSecretPlaceholderNew: "Enter App Secret",
  appSecretPlaceholderKeep: "Leave blank to keep existing saved secret",
  verificationToken: "Verification Token (optional)",
  encryptKey: "Encrypt Key (optional)",
  credentialsSection: "Credentials & Connection",
  currentMasked: "Saved",
  todayMessages: "Messages Today",
  successRate: "Success Rate",
  avgDuration: "Avg Duration",
  activeTasks: "Active Tasks",
  recentTasks: "Recent 10 Tasks",
  noTasksYet: "No tasks executed yet",
  systemPrompt: "Role & Rules (System Prompt)",
  systemPromptPlaceholder: "Describe in Markdown what this bot does, how it replies, and what is forbidden\u2026",
  templatesLabel: "Quick Templates",
  agentSection: "Coding Agent & Working Directory",
  selectedAgent: "Bound Agent",
  modelLabel: "Custom Model (optional)",
  modelPlaceholder: "Empty = CLI default, e.g. gpt-5.4",
  modelHint: "Overrides the agent CLI default model (useful if your default model returns 400 Invalid model). Admins can also send /model in chat.",
  refreshAgents: "Re-detect",
  noAgentsDetected: 'No agents detected yet. Click "Re-detect" to scan local CLIs.',
  agentAvailable: "Available",
  agentUnavailable: "Unavailable",
  agentLimitationLabel: "Execution Mode",
  agentReadOnlySupported: "Runs & syncs live inside your Orca Workspace",
  agentReadOnlyUnsupported: "The plugin does not enforce a read-only sandbox",
  pickWorkspace: "Pick an Orca workspace\u2026",
  unsavedChanges: "Unsaved changes",
  clearTasks: "Clear History",
  clearSessionsConfirmTitle: "Clear session history?",
  clearSessionsConfirmDesc: "The bot will start with a fresh context in the affected chat(s).",
  confirmClear: "Clear History",
  sessionAgentOverride: "Session Agent",
  lastActive: "Last active",
  missingCapsPrefix: "Some host capabilities are unavailable; affected features are degraded:",
  cwdLabel: "Working Directory",
  cwdPlaceholder: "Leave empty to use the active Orca workspace path",
  useWorkspaceCwd: "Use Active Workspace",
  safetySection: "Safety Execution Mode",
  safetyRiskBanner: "Risk Notice: Coding agents run real local commands and file edits in your working directory. Prefer allowlist + Read-Only or Confirm mode.",
  safetyReadOnly: "Read-only instruction (not a sandbox)",
  safetyReadOnlyDesc: "Asks the agent not to modify files. Orca and the agent control actual permissions.",
  safetyConfirm: "Confirm Before Run (Recommended)",
  safetyConfirmDesc: "Sends an interactive Feishu approval card before executing each task.",
  safetyFull: "Auto Execute",
  safetyFullDesc: "Runs tasks immediately with write access. Restrict to trusted users only.",
  triggerSection: "Triggers & Access Control",
  replyAllP2P: "Reply to all direct messages (P2P)",
  replyAllP2PHint: "Automatically handle direct messages without requiring @mention.",
  groupRequireMention: "Require @mention in group chats (Recommended)",
  groupRequireMentionHint: "Respond in group chats only when the bot is explicitly @mentioned.",
  whitelistOnly: "Whitelist only \u2014 ignore unlisted users/chats (Recommended)",
  whitelistOnlyHint: "Safe default: silently ignore senders/chats not listed in allowlist or admins.",
  allowUsers: "Allowed Users (open_id, one per line or comma-separated)",
  allowChats: "Allowed Chats (chat_id, one per line or comma-separated)",
  denyUsers: "Blocked Users",
  denyChats: "Blocked Chats",
  adminUsers: "Admin open_ids (allowed to run /agent command)",
  replySection: "Reply Style & Limits",
  replyStyle: "Reply Mode",
  replyStream: "Streaming (live-updating Feishu card)",
  replyOnce: "Single reply after completion",
  timeoutSec: "Task Timeout (seconds)",
  maxConcurrency: "Max Concurrent Tasks",
  maxHistoryTurns: "Session History Turns",
  sessionsEmpty: "No session history yet. Context is stored per chat/user and can be cleared with /reset in Feishu.",
  clearAllSessions: "Clear All History",
  newSession: "New session on next message",
  chooseSession: "Choose existing Orca Chat",
  noIdleChats: "No available idle chats for this workspace and agent.",
  clearSession: "Clear",
  turnsCount: "turns",
  logsEmpty: "No logs yet",
  logsAll: "All",
  logsCopy: "Copy Logs",
  logsCopied: "Copied to clipboard",
  logsClear: "Clear Logs",
  wizardTitle: "Add Feishu Bot",
  wizardStepMethod: "1. Method",
  wizardStepCreds: "2. Authorize",
  wizardStepProfile: "3. Profile & Rules",
  methodQrTitle: "Scan QR / Browser One-Click Auth (Recommended)",
  methodQrDesc: "Scan with Feishu/Lark mobile app or open in browser to auto-create and configure permissions & WebSocket.",
  methodManualTitle: "Manual Credentials",
  methodManualDesc: "Already have an Enterprise Self-Built App? Enter App ID & App Secret and verify.",
  qrWaitingTitle: "Scan with Feishu / Lark app, or authorize in your browser",
  qrWaitingHint: "Once approved, bot permissions, WebSocket events, and your user allowlist are configured automatically.",
  qrOpenBrowser: "Authorize in Browser",
  qrCopyLink: "Copy Auth Link",
  qrRefresh: "Refresh QR Code",
  qrLoading: "Generating authorization QR code\u2026",
  qrDomainSwitched: "Switched to Lark global domain, waiting for confirmation\u2026",
  avatarUrlLabel: "Bot Icon (CDN Image URL or Presets)",
  avatarUrlPlaceholder: "https://... image URL",
  avatarApplyBtn: "Apply Icon",
  openMainTabHint: 'Tip: Click "+" in the main workspace tab bar \u2192 Feishu Agent Bridge to open in a full-width tab.',
  next: "Next",
  back: "Back",
  finishCreate: "Create Bot",
  enableNow: "Enable immediately after creation",
  errRequired: "This field is required",
  errAppIdFormat: "App ID usually starts with cli_ \u2014 please double-check",
  copied: "Copied"
};
function getDictionary(locale) {
  return locale === "zh" ? zh : en;
}
__name(getDictionary, "getDictionary");

// src/panel/rpc.ts
async function requestWorker(name, input, options) {
  const cleanInput = input === void 0 ? void 0 : JSON.parse(JSON.stringify(input));
  return window.orca.plugin.request(name, cleanInput, options);
}
__name(requestWorker, "requestWorker");

// node_modules/preact/jsx-runtime/dist/jsxRuntime.module.js
var f3 = 0;
function u3(e3, t3, n2, o3, i3, u4) {
  t3 || (t3 = {});
  var a3, c3, p3 = t3;
  if ("ref" in p3) for (c3 in p3 = {}, t3) "ref" == c3 ? a3 = t3[c3] : p3[c3] = t3[c3];
  var l3 = { type: e3, props: p3, key: n2, ref: a3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f3, __i: -1, __u: 0, __source: i3, __self: u4 };
  if ("function" == typeof e3 && (a3 = e3.defaultProps)) for (c3 in a3) void 0 === p3[c3] && (p3[c3] = a3[c3]);
  return l.vnode && l.vnode(l3), l3;
}
__name(u3, "u");

// src/panel/components/SessionTarget.tsx
function SessionTarget({ botId, sessionKey, t: t3, notify }) {
  const [options, setOptions] = d2(null);
  const [busy, setBusy] = d2(false);
  async function select(id) {
    setBusy(true);
    try {
      await requestWorker("sessions.select", { botId, sessionKey, id });
      setOptions(null);
      notify(t3.savedToast);
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }
  __name(select, "select");
  async function list() {
    setBusy(true);
    try {
      setOptions(await requestWorker("sessions.options", { botId, sessionKey }));
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }
  __name(list, "list");
  return /* @__PURE__ */ u3("div", { children: [
    /* @__PURE__ */ u3("button", { class: "fab-btn fab-btn-sm", disabled: busy, onClick: () => void select(null), children: t3.newSession }),
    " ",
    /* @__PURE__ */ u3("button", { class: "fab-btn fab-btn-sm", disabled: busy, onClick: list, children: t3.chooseSession }),
    options && (options.length ? /* @__PURE__ */ u3(
      "select",
      {
        class: "fab-select",
        "aria-label": t3.chooseSession,
        disabled: busy,
        value: "",
        onChange: (e3) => {
          if (e3.currentTarget.value) void select(e3.currentTarget.value);
        },
        children: [
          /* @__PURE__ */ u3("option", { value: "", children: t3.chooseSession }),
          options.map((o3) => /* @__PURE__ */ u3("option", { value: o3.id, children: [
            o3.title,
            " \xB7 ",
            o3.id.slice(0, 8)
          ] }, o3.id))
        ]
      }
    ) : /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.noIdleChats }))
  ] });
}
__name(SessionTarget, "SessionTarget");

// src/panel/components/Icons.tsx
function BotStrokeIcon({ size = 18 }) {
  return /* @__PURE__ */ u3(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.75",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
      style: "flex-shrink: 0; display: block;",
      children: [
        /* @__PURE__ */ u3("path", { d: "M12 8V4H8" }),
        /* @__PURE__ */ u3("rect", { width: "16", height: "12", x: "4", y: "8", rx: "2.5" }),
        /* @__PURE__ */ u3("path", { d: "M2 14h2" }),
        /* @__PURE__ */ u3("path", { d: "M20 14h2" }),
        /* @__PURE__ */ u3("path", { d: "M15 13v2" }),
        /* @__PURE__ */ u3("path", { d: "M9 13v2" })
      ]
    }
  );
}
__name(BotStrokeIcon, "BotStrokeIcon");
function CheckStrokeIcon({ size = 11 }) {
  return /* @__PURE__ */ u3(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "3",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
      style: "display: block;",
      children: /* @__PURE__ */ u3("path", { d: "M20 6 9 17l-5-5" })
    }
  );
}
__name(CheckStrokeIcon, "CheckStrokeIcon");

// src/panel/components/CheckboxRow.tsx
function CheckboxRow({ checked, onChange, label, hint }) {
  return /* @__PURE__ */ u3("label", { class: "fab-checkbox-row", children: [
    /* @__PURE__ */ u3(
      "input",
      {
        type: "checkbox",
        class: "fab-sr-only",
        checked,
        onChange: (e3) => onChange(e3.currentTarget.checked)
      }
    ),
    /* @__PURE__ */ u3("span", { class: `fab-checkbox-box ${checked ? "is-checked" : ""}`, "aria-hidden": "true", children: checked && /* @__PURE__ */ u3(CheckStrokeIcon, { size: 11 }) }),
    /* @__PURE__ */ u3("span", { class: "fab-checkbox-text", children: [
      /* @__PURE__ */ u3("span", { class: "fab-checkbox-label", children: label }),
      hint && /* @__PURE__ */ u3("span", { class: "fab-checkbox-hint", children: hint })
    ] })
  ] });
}
__name(CheckboxRow, "CheckboxRow");

// src/panel/components/ScrollRow.tsx
function ScrollRow({ children, className = "", align = "start" }) {
  const ref = A2(null);
  const [fadeLeft, setFadeLeft] = d2(false);
  const [fadeRight, setFadeRight] = d2(false);
  const syncFade = q2(() => {
    const el = ref.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setFadeLeft(el.scrollLeft > 2);
    setFadeRight(maxScroll - el.scrollLeft > 2);
  }, []);
  h2(() => {
    syncFade();
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => syncFade());
    ro.observe(el);
    return () => ro.disconnect();
  }, [syncFade, children]);
  const handleWheel = /* @__PURE__ */ __name((e3) => {
    const el = ref.current;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(e3.deltaY) > Math.abs(e3.deltaX)) {
      e3.preventDefault();
      el.scrollLeft += e3.deltaY;
      syncFade();
    }
  }, "handleWheel");
  const maskClass = fadeLeft && fadeRight ? "is-fade-both" : fadeLeft ? "is-fade-left" : fadeRight ? "is-fade-right" : "";
  return /* @__PURE__ */ u3(
    "div",
    {
      ref,
      class: `fab-scroll-strip ${align === "end" ? "is-align-end" : ""} ${maskClass} ${className}`.trim(),
      onScroll: syncFade,
      onWheel: handleWheel,
      children
    }
  );
}
__name(ScrollRow, "ScrollRow");

// src/panel/components/AddBotWizard.tsx
function AddBotWizard({
  t: t3,
  locale,
  agents,
  defaultCwd,
  onClose,
  onTest,
  onCreate
}) {
  const [step, setStep] = d2(1);
  const [method, setMethod] = d2("qr");
  const [domain, setDomain] = d2("feishu");
  const [appId, setAppId] = d2("");
  const [appSecret, setAppSecret] = d2("");
  const [verificationToken, setVerificationToken] = d2("");
  const [encryptKey, setEncryptKey] = d2("");
  const [qrLoading, setQrLoading] = d2(false);
  const [qrInfo, setQrInfo] = d2(null);
  const [qrStatusMsg, setQrStatusMsg] = d2("");
  const [qrError, setQrError] = d2("");
  const [authorizedUserOpenId, setAuthorizedUserOpenId] = d2("");
  const [testing, setTesting] = d2(false);
  const [testResult, setTestResult] = d2(null);
  const [name, setName] = d2("");
  const [description, setDescription] = d2("");
  const [avatarDataUri, setAvatarDataUri] = d2(void 0);
  const [botOpenId, setBotOpenId] = d2(void 0);
  const [systemPrompt, setSystemPrompt] = d2(
    locale === "zh" ? RULE_TEMPLATES[0].promptZh : RULE_TEMPLATES[0].promptEn
  );
  const [agentId, setAgentId] = d2(
    agents.find((a3) => a3.available)?.id ?? agents[0]?.id ?? ""
  );
  const [model, setModel] = d2("");
  const [safetyMode, setSafetyMode] = d2("confirm");
  const [enableNow, setEnableNow] = d2(true);
  const [submitting, setSubmitting] = d2(false);
  const [formError, setFormError] = d2("");
  const startQrSession = /* @__PURE__ */ __name(async (targetDomain) => {
    if (qrInfo?.sessionId) {
      void requestWorker("bots.cancelQrAuth", { sessionId: qrInfo.sessionId }).catch(() => void 0);
    }
    setQrLoading(true);
    setQrError("");
    setQrStatusMsg("");
    setQrInfo(null);
    try {
      const res = await requestWorker("bots.startQrAuth", { domain: targetDomain });
      setQrInfo(res);
    } catch (err) {
      setQrError(err instanceof Error ? err.message : String(err));
    } finally {
      setQrLoading(false);
    }
  }, "startQrSession");
  h2(() => {
    if (step !== 2 || method !== "qr") return;
    void startQrSession(domain);
    return () => {
      setQrInfo((prev) => {
        if (prev?.sessionId) {
          void requestWorker("bots.cancelQrAuth", { sessionId: prev.sessionId }).catch(
            () => void 0
          );
        }
        return null;
      });
    };
  }, [step, method, domain]);
  h2(() => {
    const sub = window.orca.plugin.on("bridge.qrAuthUpdate", (evt) => {
      if (!qrInfo || evt.sessionId !== qrInfo.sessionId) return;
      if (evt.status === "domain_switched") {
        setQrStatusMsg(t3.qrDomainSwitched);
      } else if (evt.status === "error") {
        setQrError(evt.error);
      } else if (evt.status === "success") {
        setDomain(evt.domain);
        setAppId(evt.appId);
        setAppSecret(evt.appSecret);
        if (evt.userOpenId) setAuthorizedUserOpenId(evt.userOpenId);
        if (evt.botName) setName(evt.botName);
        else setName(`Feishu Bot (${evt.appId.slice(0, 10)})`);
        if (evt.avatarDataUri) setAvatarDataUri(evt.avatarDataUri);
        if (evt.botOpenId) setBotOpenId(evt.botOpenId);
        setFormError("");
        setStep(3);
      }
    });
    return () => sub.dispose();
  }, [qrInfo?.sessionId, t3.qrDomainSwitched]);
  const handleTest = /* @__PURE__ */ __name(async () => {
    if (!appId.trim() || !appSecret.trim()) {
      setFormError(t3.errRequired);
      return;
    }
    setFormError("");
    setTesting(true);
    setTestResult(null);
    try {
      const res = await onTest({ domain, appId: appId.trim(), appSecret: appSecret.trim() });
      setTestResult(res);
      if (res.ok) {
        if (res.botName && !name.trim()) setName(res.botName);
        if (res.avatarDataUri) setAvatarDataUri(res.avatarDataUri);
        if (res.botOpenId) setBotOpenId(res.botOpenId);
      }
    } catch (err) {
      setTestResult({
        ok: false,
        error: err instanceof Error ? err.message : String(err)
      });
    } finally {
      setTesting(false);
    }
  }, "handleTest");
  const handleNextFromStep2Manual = /* @__PURE__ */ __name(() => {
    if (!appId.trim() || !appSecret.trim()) {
      setFormError(t3.errRequired);
      return;
    }
    setFormError("");
    if (!name.trim()) {
      setName(testResult?.botName || `Feishu Bot (${appId.trim().slice(0, 10)})`);
    }
    setStep(3);
  }, "handleNextFromStep2Manual");
  const handleCreate = /* @__PURE__ */ __name(async () => {
    if (!name.trim() || !appId.trim() || !appSecret.trim()) {
      setFormError(t3.errRequired);
      return;
    }
    setFormError("");
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        domain,
        appId: appId.trim(),
        appSecret: appSecret.trim(),
        enabled: enableNow,
        systemPrompt,
        agentId,
        model: model.trim(),
        cwd: defaultCwd,
        safetyMode,
        ...avatarDataUri && avatarDataUri.length <= 24e3 ? { avatarDataUri } : {},
        ...botOpenId ? { botOpenId } : {},
        ...verificationToken.trim() ? { verificationToken: verificationToken.trim() } : {},
        ...encryptKey.trim() ? { encryptKey: encryptKey.trim() } : {},
        ...authorizedUserOpenId ? {
          triggers: {
            allowUsers: [authorizedUserOpenId],
            adminUsers: [authorizedUserOpenId]
          }
        } : {}
      };
      await onCreate(payload);
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }, "handleCreate");
  return /* @__PURE__ */ u3("div", { class: "fab-modal-backdrop", role: "dialog", "aria-modal": "true", "aria-label": t3.wizardTitle, children: /* @__PURE__ */ u3("div", { class: "fab-modal", children: [
    /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
      /* @__PURE__ */ u3("strong", { style: "font-size: 14.5px", children: t3.wizardTitle }),
      /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: onClose, children: "\u2715" })
    ] }),
    /* @__PURE__ */ u3("div", { class: "fab-stepper", children: [
      /* @__PURE__ */ u3("div", { class: `fab-stepper-item ${step === 1 ? "is-active" : ""}`, children: t3.wizardStepMethod }),
      /* @__PURE__ */ u3("div", { class: `fab-stepper-item ${step === 2 ? "is-active" : ""}`, children: t3.wizardStepCreds }),
      /* @__PURE__ */ u3("div", { class: `fab-stepper-item ${step === 3 ? "is-active" : ""}`, children: t3.wizardStepProfile })
    ] }),
    step === 1 && /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3("div", { class: "fab-choice-grid", children: [
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: `fab-choice-card ${method === "qr" ? "is-selected" : ""}`,
            onClick: () => setMethod("qr"),
            children: [
              /* @__PURE__ */ u3("strong", { children: t3.methodQrTitle }),
              /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.methodQrDesc })
            ]
          }
        ),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: `fab-choice-card ${method === "manual" ? "is-selected" : ""}`,
            onClick: () => setMethod("manual"),
            children: [
              /* @__PURE__ */ u3("strong", { children: t3.methodManualTitle }),
              /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.methodManualDesc })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-row-end", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: onClose, children: t3.cancel }),
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-primary", onClick: () => setStep(2), children: t3.next })
      ] })
    ] }),
    step === 2 && method === "qr" && /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.domain }),
        /* @__PURE__ */ u3(
          "select",
          {
            class: "fab-select",
            value: domain,
            onChange: (e3) => setDomain(e3.currentTarget.value || "feishu"),
            children: [
              /* @__PURE__ */ u3("option", { value: "feishu", children: t3.domainFeishu }),
              /* @__PURE__ */ u3("option", { value: "lark", children: t3.domainLark })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-qr-card", children: [
        /* @__PURE__ */ u3("strong", { children: t3.qrWaitingTitle }),
        /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.qrWaitingHint }),
        qrLoading && /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.qrLoading }),
        !qrLoading && qrInfo && /* @__PURE__ */ u3(S, { children: [
          /* @__PURE__ */ u3("img", { class: "fab-qr-img", src: qrInfo.qrDataUri, alt: "Feishu QR Code" }),
          /* @__PURE__ */ u3("div", { class: "fab-equal-actions", children: [
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn fab-btn-primary",
                disabled: !window.orca?.shell?.openExternal,
                onClick: () => {
                  if (window.orca?.shell?.openExternal) {
                    void window.orca.shell.openExternal(qrInfo.authUrl);
                  }
                },
                children: [
                  t3.qrOpenBrowser,
                  " \u2197"
                ]
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn",
                onClick: () => {
                  void navigator.clipboard?.writeText(qrInfo.authUrl);
                  setQrStatusMsg(t3.copied);
                },
                children: t3.qrCopyLink
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn",
                onClick: () => void startQrSession(domain),
                children: t3.qrRefresh
              }
            )
          ] })
        ] }),
        qrStatusMsg && /* @__PURE__ */ u3("div", { class: "fab-hint", children: qrStatusMsg }),
        qrError && /* @__PURE__ */ u3("div", { class: "fab-error-text", children: qrError })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: () => setStep(1), children: t3.back }),
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: () => setMethod("manual"), children: t3.methodManualTitle })
      ] })
    ] }),
    step === 2 && method === "manual" && /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.domain }),
        /* @__PURE__ */ u3(
          "select",
          {
            class: "fab-select",
            value: domain,
            onChange: (e3) => setDomain(e3.currentTarget.value || "feishu"),
            children: [
              /* @__PURE__ */ u3("option", { value: "feishu", children: t3.domainFeishu }),
              /* @__PURE__ */ u3("option", { value: "lark", children: t3.domainLark })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: [
          t3.appId,
          " *"
        ] }),
        /* @__PURE__ */ u3(
          "input",
          {
            class: "fab-input",
            type: "text",
            value: appId,
            placeholder: "cli_a1b2c3d4e5f6...",
            onInput: (e3) => setAppId(e3.currentTarget.value)
          }
        ),
        appId.trim().length > 0 && !appId.trim().startsWith("cli_") && /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.errAppIdFormat })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: [
          t3.appSecret,
          " *"
        ] }),
        /* @__PURE__ */ u3(
          "input",
          {
            class: "fab-input",
            type: "password",
            value: appSecret,
            placeholder: t3.appSecretPlaceholderNew,
            onInput: (e3) => setAppSecret(e3.currentTarget.value)
          }
        ),
        /* @__PURE__ */ u3("span", { class: "fab-hint", children: t3.appSecretHint })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
        /* @__PURE__ */ u3("div", { class: "fab-field", children: [
          /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.verificationToken }),
          /* @__PURE__ */ u3(
            "input",
            {
              class: "fab-input",
              type: "password",
              value: verificationToken,
              onInput: (e3) => setVerificationToken(e3.currentTarget.value)
            }
          )
        ] }),
        /* @__PURE__ */ u3("div", { class: "fab-field", children: [
          /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.encryptKey }),
          /* @__PURE__ */ u3(
            "input",
            {
              class: "fab-input",
              type: "password",
              value: encryptKey,
              onInput: (e3) => setEncryptKey(e3.currentTarget.value)
            }
          )
        ] })
      ] }),
      testResult && /* @__PURE__ */ u3("div", { class: `fab-alert ${testResult.ok ? "" : "fab-alert-danger"}`, children: testResult.ok ? /* @__PURE__ */ u3("div", { style: "display: flex; align-items: center; gap: 10px;", children: [
        /* @__PURE__ */ u3("div", { class: "fab-avatar", children: testResult.avatarDataUri ? /* @__PURE__ */ u3("img", { src: testResult.avatarDataUri, alt: testResult.botName || "" }) : /* @__PURE__ */ u3(BotStrokeIcon, { size: 17 }) }),
        /* @__PURE__ */ u3("div", { children: [
          /* @__PURE__ */ u3("strong", { children: t3.testSuccess }),
          /* @__PURE__ */ u3("div", { class: "fab-hint", children: testResult.botName })
        ] })
      ] }) : /* @__PURE__ */ u3("div", { children: [
        /* @__PURE__ */ u3("strong", { children: [
          t3.testFailed,
          ": "
        ] }),
        /* @__PURE__ */ u3("span", { children: testResult.error })
      ] }) }),
      formError && /* @__PURE__ */ u3("div", { class: "fab-error-text", children: formError }),
      /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn",
            disabled: testing || !appId.trim() || !appSecret.trim(),
            onClick: handleTest,
            children: testing ? t3.testing : t3.testConnection
          }
        ),
        /* @__PURE__ */ u3("div", { class: "fab-row-end", children: [
          /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: () => setStep(1), children: t3.back }),
          /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-primary",
              onClick: handleNextFromStep2Manual,
              children: t3.next
            }
          )
        ] })
      ] })
    ] }),
    step === 3 && /* @__PURE__ */ u3(S, { children: [
      /* @__PURE__ */ u3("div", { style: "display: flex; align-items: center; gap: 12px;", children: [
        /* @__PURE__ */ u3("div", { class: "fab-avatar", style: "width: 40px; height: 40px;", children: avatarDataUri ? /* @__PURE__ */ u3("img", { src: avatarDataUri, alt: name || "Bot" }) : /* @__PURE__ */ u3(BotStrokeIcon, { size: 19 }) }),
        /* @__PURE__ */ u3("div", { class: "fab-field", style: "flex: 1;", children: [
          /* @__PURE__ */ u3("label", { class: "fab-label", children: [
            t3.botName,
            " *"
          ] }),
          /* @__PURE__ */ u3(
            "input",
            {
              class: "fab-input",
              type: "text",
              value: name,
              onInput: (e3) => setName(e3.currentTarget.value)
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.botDesc }),
        /* @__PURE__ */ u3(
          "input",
          {
            class: "fab-input",
            type: "text",
            value: description,
            placeholder: t3.botDescPlaceholder,
            onInput: (e3) => setDescription(e3.currentTarget.value)
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.selectedAgent }),
        /* @__PURE__ */ u3(
          "select",
          {
            class: "fab-select",
            value: agentId,
            onChange: (e3) => setAgentId(e3.currentTarget.value),
            children: agents.map((ag) => /* @__PURE__ */ u3("option", { value: ag.id, disabled: !ag.available, children: [
              ag.displayName,
              !ag.available ? ` (${t3.agentUnavailable})` : ""
            ] }, ag.id))
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("div", { class: "fab-row-between", style: "gap: 10px;", children: [
          /* @__PURE__ */ u3("label", { class: "fab-label-nowrap", children: t3.systemPrompt }),
          /* @__PURE__ */ u3(ScrollRow, { align: "end", children: RULE_TEMPLATES.map((tpl) => /* @__PURE__ */ u3(
            "button",
            {
              type: "button",
              class: "fab-btn fab-btn-sm",
              onClick: () => {
                setSystemPrompt(locale === "zh" ? tpl.promptZh : tpl.promptEn);
                if (!description.trim()) {
                  setDescription(locale === "zh" ? tpl.descriptionZh : tpl.descriptionEn);
                }
              },
              children: locale === "zh" ? tpl.nameZh : tpl.nameEn
            },
            tpl.id
          )) })
        ] }),
        /* @__PURE__ */ u3(
          "textarea",
          {
            class: "fab-textarea",
            value: systemPrompt,
            onInput: (e3) => setSystemPrompt(e3.currentTarget.value)
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-field", children: [
        /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.safetySection }),
        /* @__PURE__ */ u3(
          "select",
          {
            class: "fab-select",
            value: safetyMode,
            onChange: (e3) => setSafetyMode(e3.currentTarget.value),
            children: [
              /* @__PURE__ */ u3("option", { value: "confirm", children: t3.safetyConfirm }),
              /* @__PURE__ */ u3("option", { value: "read-only", children: t3.safetyReadOnly }),
              /* @__PURE__ */ u3("option", { value: "full", children: t3.safetyFull })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-setting-list", children: /* @__PURE__ */ u3(
        CheckboxRow,
        {
          checked: enableNow,
          onChange: setEnableNow,
          label: t3.enableNow
        }
      ) }),
      formError && /* @__PURE__ */ u3("div", { class: "fab-error-text", children: formError }),
      /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: () => setStep(2), children: t3.back }),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn fab-btn-primary",
            disabled: submitting,
            onClick: handleCreate,
            children: submitting ? t3.saving : t3.finishCreate
          }
        )
      ] })
    ] })
  ] }) });
}
__name(AddBotWizard, "AddBotWizard");

// src/panel/App.tsx
function parseIdList(raw) {
  return raw.split(/[\n,]+/).map((s3) => s3.trim()).filter((s3, idx, arr) => s3.length > 0 && arr.indexOf(s3) === idx);
}
__name(parseIdList, "parseIdList");
function formatIdList(list) {
  return list.join("\n");
}
__name(formatIdList, "formatIdList");
function statusLabel(state, t3) {
  switch (state) {
    case "connected":
      return t3.statusConnected;
    case "connecting":
      return t3.statusConnecting;
    case "reconnecting":
      return t3.statusReconnecting;
    case "error":
      return t3.statusError;
    default:
      return t3.statusStopped;
  }
}
__name(statusLabel, "statusLabel");
function App() {
  const [locale, setLocale] = d2(detectInitialLocale);
  const t3 = T2(() => getDictionary(locale), [locale]);
  const [snapshot, setSnapshot] = d2(null);
  const [loading, setLoading] = d2(true);
  const [loadError, setLoadError] = d2("");
  const [selectedBotId, setSelectedBotId] = d2(null);
  const [activeTab, setActiveTab] = d2("overview");
  const [showWizard, setShowWizard] = d2(false);
  const [confirmDeleteId, setConfirmDeleteId] = d2(null);
  const [confirmClearSessions, setConfirmClearSessions] = d2(null);
  const [toast, setToast] = d2("");
  const [logFilter, setLogFilter] = d2("all");
  const [draftName, setDraftName] = d2("");
  const [draftDesc, setDraftDesc] = d2("");
  const [draftDomain, setDraftDomain] = d2("feishu");
  const [draftAppId, setDraftAppId] = d2("");
  const [draftAppSecret, setDraftAppSecret] = d2("");
  const [draftVerificationToken, setDraftVerificationToken] = d2("");
  const [draftEncryptKey, setDraftEncryptKey] = d2("");
  const [draftSystemPrompt, setDraftSystemPrompt] = d2("");
  const [draftAgentId, setDraftAgentId] = d2("");
  const [draftModel, setDraftModel] = d2("");
  const [draftCwd, setDraftCwd] = d2("");
  const [draftReplyAllP2P, setDraftReplyAllP2P] = d2(true);
  const [draftGroupMention, setDraftGroupMention] = d2(true);
  const [draftWhitelistOnly, setDraftWhitelistOnly] = d2(true);
  const [draftAllowUsers, setDraftAllowUsers] = d2("");
  const [draftAllowChats, setDraftAllowChats] = d2("");
  const [draftDenyUsers, setDraftDenyUsers] = d2("");
  const [draftDenyChats, setDraftDenyChats] = d2("");
  const [draftAdminUsers, setDraftAdminUsers] = d2("");
  const [draftReplyStyle, setDraftReplyStyle] = d2("stream");
  const [draftSafetyMode, setDraftSafetyMode] = d2("confirm");
  const [draftTimeoutSec, setDraftTimeoutSec] = d2(120);
  const [draftMaxConcurrency, setDraftMaxConcurrency] = d2(2);
  const [draftMaxHistoryTurns, setDraftMaxHistoryTurns] = d2(10);
  const [saving, setSaving] = d2(false);
  const [refreshingAgents, setRefreshingAgents] = d2(false);
  const [testingBot, setTestingBot] = d2(false);
  const [botTestResult, setBotTestResult] = d2(null);
  const [saveError, setSaveError] = d2("");
  const logBoxRef = A2(null);
  const showToast = /* @__PURE__ */ __name((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => prev === msg ? "" : prev);
    }, 2400);
  }, "showToast");
  const selectedBot = T2(() => {
    if (!snapshot || snapshot.bots.length === 0) return null;
    return snapshot.bots.find((b2) => b2.config.id === selectedBotId) ?? snapshot.bots[0] ?? null;
  }, [snapshot, selectedBotId]);
  h2(() => {
    if (!selectedBot) return;
    const c3 = selectedBot.config;
    setDraftName(c3.name);
    setDraftDesc(c3.description);
    setDraftDomain(c3.domain);
    setDraftAppId(c3.appId);
    setDraftAppSecret("");
    setDraftVerificationToken("");
    setDraftEncryptKey("");
    setDraftSystemPrompt(c3.systemPrompt);
    setDraftAgentId(c3.agentId);
    setDraftModel(c3.model ?? "");
    setDraftCwd(c3.cwd);
    setDraftReplyAllP2P(c3.triggers.replyAllP2P);
    setDraftGroupMention(c3.triggers.groupRequireMention);
    setDraftWhitelistOnly(c3.triggers.whitelistOnly);
    setDraftAllowUsers(formatIdList(c3.triggers.allowUsers));
    setDraftAllowChats(formatIdList(c3.triggers.allowChats));
    setDraftDenyUsers(formatIdList(c3.triggers.denyUsers));
    setDraftDenyChats(formatIdList(c3.triggers.denyChats));
    setDraftAdminUsers(formatIdList(c3.triggers.adminUsers));
    setDraftReplyStyle(c3.replyStyle);
    setDraftSafetyMode(c3.safetyMode);
    setDraftTimeoutSec(c3.timeoutSec);
    setDraftMaxConcurrency(c3.maxConcurrency);
    setDraftMaxHistoryTurns(c3.maxHistoryTurns);
    setBotTestResult(null);
    setSaveError("");
  }, [selectedBot?.config.id, selectedBot?.config.updatedAt]);
  const isDirty = T2(() => {
    if (!selectedBot) return false;
    const c3 = selectedBot.config;
    return draftName !== c3.name || draftDesc !== c3.description || draftDomain !== c3.domain || draftAppId !== c3.appId || draftAppSecret.length > 0 || draftVerificationToken.length > 0 || draftEncryptKey.length > 0 || draftSystemPrompt !== c3.systemPrompt || draftAgentId !== c3.agentId || draftModel !== (c3.model ?? "") || draftCwd !== c3.cwd || draftReplyAllP2P !== c3.triggers.replyAllP2P || draftGroupMention !== c3.triggers.groupRequireMention || draftWhitelistOnly !== c3.triggers.whitelistOnly || draftAllowUsers !== formatIdList(c3.triggers.allowUsers) || draftAllowChats !== formatIdList(c3.triggers.allowChats) || draftDenyUsers !== formatIdList(c3.triggers.denyUsers) || draftDenyChats !== formatIdList(c3.triggers.denyChats) || draftAdminUsers !== formatIdList(c3.triggers.adminUsers) || draftReplyStyle !== c3.replyStyle || draftSafetyMode !== c3.safetyMode || draftTimeoutSec !== c3.timeoutSec || draftMaxConcurrency !== c3.maxConcurrency || draftMaxHistoryTurns !== c3.maxHistoryTurns;
  }, [
    selectedBot,
    draftName,
    draftDesc,
    draftDomain,
    draftAppId,
    draftAppSecret,
    draftVerificationToken,
    draftEncryptKey,
    draftSystemPrompt,
    draftAgentId,
    draftModel,
    draftCwd,
    draftReplyAllP2P,
    draftGroupMention,
    draftWhitelistOnly,
    draftAllowUsers,
    draftAllowChats,
    draftDenyUsers,
    draftDenyChats,
    draftAdminUsers,
    draftReplyStyle,
    draftSafetyMode,
    draftTimeoutSec,
    draftMaxConcurrency,
    draftMaxHistoryTurns
  ]);
  h2(() => {
    let mounted = true;
    const load = /* @__PURE__ */ __name(async () => {
      try {
        setLoading(true);
        const data = await requestWorker("bridge.getState", void 0);
        if (!mounted) return;
        setSnapshot(data);
        if (data.bots.length > 0) {
          setSelectedBotId((prev) => prev ?? data.bots[0].config.id);
        }
        setLoadError("");
      } catch (err) {
        if (!mounted) return;
        setLoadError(err instanceof Error ? err.message : String(err));
      } finally {
        if (mounted) setLoading(false);
      }
    }, "load");
    void load();
    const disposables = [
      window.orca.plugin.on("bridge.botUpdated", ({ bot }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          const exists = prev.bots.some((b2) => b2.config.id === bot.config.id);
          const bots = exists ? prev.bots.map((b2) => b2.config.id === bot.config.id ? bot : b2) : [...prev.bots, bot];
          return { ...prev, bots };
        });
      }),
      window.orca.plugin.on("bridge.botDeleted", ({ id }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            bots: prev.bots.filter((b2) => b2.config.id !== id),
            sessions: prev.sessions.filter((s3) => s3.botId !== id),
            recentTasks: prev.recentTasks.filter((item) => item.botId !== id)
          };
        });
      }),
      window.orca.plugin.on("bridge.botRuntime", ({ id, runtime, stats }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            bots: prev.bots.map((b2) => b2.config.id === id ? { ...b2, runtime, stats } : b2)
          };
        });
      }),
      window.orca.plugin.on("bridge.log", ({ entry }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          const next = [...prev.logs, entry].slice(-300);
          return { ...prev, logs: next };
        });
      }),
      window.orca.plugin.on("bridge.taskUpdated", ({ task }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          const others = prev.recentTasks.filter((item) => item.id !== task.id);
          return { ...prev, recentTasks: [task, ...others].slice(0, 50) };
        });
      }),
      window.orca.plugin.on("bridge.sessionsUpdated", ({ botId, sessions }) => {
        setSnapshot((prev) => {
          if (!prev) return prev;
          const others = prev.sessions.filter((s3) => s3.botId !== botId);
          return { ...prev, sessions: [...sessions, ...others] };
        });
      }),
      window.orca.plugin.on("bridge.agentsUpdated", ({ agents }) => {
        setSnapshot((prev) => prev ? { ...prev, agents } : prev);
      })
    ];
    return () => {
      mounted = false;
      for (const d3 of disposables) d3.dispose();
    };
  }, []);
  h2(() => {
    const onKeyDown = /* @__PURE__ */ __name((e3) => {
      if (e3.key === "Escape") {
        setShowWizard(false);
        setConfirmDeleteId(null);
        setConfirmClearSessions(null);
      } else if ((e3.metaKey || e3.ctrlKey) && e3.key.toLowerCase() === "s") {
        if (selectedBot && isDirty && !saving) {
          e3.preventDefault();
          void handleSaveBot();
        }
      }
    }, "onKeyDown");
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedBot, isDirty, saving]);
  h2(() => {
    if (activeTab === "logs" && logBoxRef.current) {
      logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight;
    }
  }, [activeTab, snapshot?.logs.length]);
  const handleCreateBot = /* @__PURE__ */ __name(async (input) => {
    const { bot } = await requestWorker("bots.create", input);
    setSelectedBotId(bot.config.id);
    showToast(t3.savedToast);
  }, "handleCreateBot");
  const handleSaveBot = /* @__PURE__ */ __name(async () => {
    if (!selectedBot) return;
    if (!draftName.trim() || !draftAppId.trim()) {
      setSaveError(t3.errRequired);
      return;
    }
    setSaveError("");
    setSaving(true);
    try {
      const payload = {
        id: selectedBot.config.id,
        name: draftName.trim(),
        description: draftDesc.trim(),
        domain: draftDomain,
        appId: draftAppId.trim(),
        appSecret: draftAppSecret.trim() || void 0,
        verificationToken: draftVerificationToken.trim() || void 0,
        encryptKey: draftEncryptKey.trim() || void 0,
        systemPrompt: draftSystemPrompt,
        agentId: draftAgentId,
        model: draftModel.trim(),
        cwd: draftCwd.trim(),
        triggers: {
          replyAllP2P: draftReplyAllP2P,
          groupRequireMention: draftGroupMention,
          whitelistOnly: draftWhitelistOnly,
          allowUsers: parseIdList(draftAllowUsers),
          allowChats: parseIdList(draftAllowChats),
          denyUsers: parseIdList(draftDenyUsers),
          denyChats: parseIdList(draftDenyChats),
          adminUsers: parseIdList(draftAdminUsers)
        },
        replyStyle: draftReplyStyle,
        safetyMode: draftSafetyMode,
        timeoutSec: Math.min(600, Math.max(10, Number(draftTimeoutSec) || 120)),
        maxConcurrency: Math.min(10, Math.max(1, Number(draftMaxConcurrency) || 2)),
        maxHistoryTurns: Math.min(50, Math.max(1, Number(draftMaxHistoryTurns) || 10))
      };
      await requestWorker("bots.update", payload);
      setDraftAppSecret("");
      setDraftVerificationToken("");
      setDraftEncryptKey("");
      showToast(t3.savedToast);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }, "handleSaveBot");
  const handleToggleBot = /* @__PURE__ */ __name(async (bot, e3) => {
    e3?.stopPropagation();
    try {
      await requestWorker("bots.toggle", {
        id: bot.config.id,
        enabled: !bot.config.enabled
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err));
    }
  }, "handleToggleBot");
  const handleRefreshAgents = /* @__PURE__ */ __name(async () => {
    setRefreshingAgents(true);
    try {
      const { agents } = await requestWorker("agents.refresh", void 0);
      setSnapshot((prev) => prev ? { ...prev, agents } : prev);
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err));
    } finally {
      setRefreshingAgents(false);
    }
  }, "handleRefreshAgents");
  const handleTestSelectedBot = /* @__PURE__ */ __name(async () => {
    if (!selectedBot) return;
    setTestingBot(true);
    setBotTestResult(null);
    try {
      const res = await requestWorker("bots.testConnection", {
        domain: draftDomain,
        appId: draftAppId.trim(),
        appSecret: draftAppSecret.trim() || void 0,
        botId: selectedBot.config.id
      });
      setBotTestResult(res);
    } catch (err) {
      setBotTestResult({ ok: false, error: err instanceof Error ? err.message : String(err) });
    } finally {
      setTestingBot(false);
    }
  }, "handleTestSelectedBot");
  const handleConfirmDelete = /* @__PURE__ */ __name(async () => {
    if (!confirmDeleteId) return;
    try {
      await requestWorker("bots.delete", { id: confirmDeleteId });
      if (selectedBotId === confirmDeleteId) setSelectedBotId(null);
      setConfirmDeleteId(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err));
    }
  }, "handleConfirmDelete");
  const handleConfirmClearSessions = /* @__PURE__ */ __name(async () => {
    if (!confirmClearSessions) return;
    try {
      await requestWorker("sessions.clear", confirmClearSessions);
      setConfirmClearSessions(null);
      showToast(t3.savedToast);
    } catch (err) {
      showToast(err instanceof Error ? err.message : String(err));
    }
  }, "handleConfirmClearSessions");
  const missingCapabilities = T2(() => {
    const caps = snapshot?.capabilities;
    if (!caps) return [];
    const missing = [];
    if (!caps.hasStorage) missing.push("storage:own");
    if (!caps.hasSecrets) missing.push("secrets:own");
    if (!caps.hasNotifications) missing.push("notifications:show");
    if (!caps.hasWorkspaceRead) missing.push("workspace:read");
    return missing;
  }, [snapshot?.capabilities]);
  const selectedAgentInfo = T2(() => {
    if (!snapshot) return void 0;
    return snapshot.agents.find((a3) => a3.id === draftAgentId);
  }, [snapshot, draftAgentId]);
  const botSessions = T2(() => {
    if (!snapshot || !selectedBot) return [];
    return snapshot.sessions.filter((s3) => s3.botId === selectedBot.config.id);
  }, [snapshot, selectedBot]);
  const botTasks = T2(() => {
    if (!snapshot || !selectedBot) return [];
    return snapshot.recentTasks.filter((x2) => x2.botId === selectedBot.config.id).slice(0, 10);
  }, [snapshot, selectedBot]);
  const filteredLogs = T2(() => {
    if (!snapshot) return [];
    return snapshot.logs.filter((entry) => {
      if (selectedBot && entry.botId && entry.botId !== selectedBot.config.id) return false;
      if (logFilter !== "all" && entry.level !== logFilter) return false;
      return true;
    });
  }, [snapshot, selectedBot, logFilter]);
  const copyLogs = /* @__PURE__ */ __name(async () => {
    const text = filteredLogs.map(
      (l3) => `[${new Date(l3.timestamp).toLocaleTimeString()}][${l3.level}][${l3.scope}] ${l3.message}`
    ).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showToast(t3.logsCopied);
    } catch {
      showToast("Clipboard unavailable");
    }
  }, "copyLogs");
  return /* @__PURE__ */ u3("div", { class: "fab-shell", children: [
    /* @__PURE__ */ u3("header", { class: "fab-topbar", children: [
      /* @__PURE__ */ u3("div", { class: "fab-brand", children: [
        /* @__PURE__ */ u3("span", { class: "fab-brand-icon-wrap", children: /* @__PURE__ */ u3("img", { src: "./icon.png", width: "24", height: "24", alt: "" }) }),
        /* @__PURE__ */ u3("div", { class: "fab-brand-title", children: t3.appTitle })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-topbar-actions", children: [
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn fab-btn-sm",
            onClick: () => setLocale((l3) => l3 === "zh" ? "en" : "zh"),
            title: "Switch Language",
            children: locale === "zh" ? "EN" : "\u4E2D\u6587"
          }
        ),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn fab-btn-primary fab-btn-sm",
            onClick: () => setShowWizard(true),
            children: [
              "+ ",
              t3.addBot
            ]
          }
        )
      ] })
    ] }),
    (snapshot?.capabilities.secretsProtection === "unavailable" || missingCapabilities.length > 0) && /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-danger", style: "margin: 8px 16px 0;", children: [
      /* @__PURE__ */ u3("strong", { children: [
        t3.capabilityWarningTitle,
        ": "
      ] }),
      snapshot?.capabilities.secretsProtection === "unavailable" && /* @__PURE__ */ u3("span", { children: [
        t3.secretsUnavailable,
        " "
      ] }),
      missingCapabilities.length > 0 && /* @__PURE__ */ u3("span", { children: [
        t3.missingCapsPrefix,
        " ",
        missingCapabilities.join(", ")
      ] })
    ] }),
    loading && /* @__PURE__ */ u3("div", { style: "padding: 20px; display: flex; flex-direction: column; gap: 12px;", children: [
      /* @__PURE__ */ u3("div", { class: "fab-skeleton", style: "width: 40%; height: 22px;" }),
      /* @__PURE__ */ u3("div", { class: "fab-skeleton", style: "width: 100%; height: 80px;" }),
      /* @__PURE__ */ u3("div", { class: "fab-skeleton", style: "width: 85%; height: 80px;" })
    ] }),
    !loading && loadError && /* @__PURE__ */ u3("div", { style: "padding: 20px;", children: /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-danger", children: loadError }) }),
    !loading && snapshot && snapshot.bots.length === 0 && /* @__PURE__ */ u3("div", { class: "fab-empty", children: /* @__PURE__ */ u3("div", { class: "fab-empty-inner", children: [
      /* @__PURE__ */ u3("div", { class: "fab-empty-hero", children: [
        /* @__PURE__ */ u3("h1", { children: t3.noBotsTitle }),
        /* @__PURE__ */ u3("p", { children: t3.noBotsSubtitle })
      ] }),
      /* @__PURE__ */ u3("div", { class: "fab-steps-grid", children: [
        /* @__PURE__ */ u3("div", { class: "fab-step-card", children: [
          /* @__PURE__ */ u3("h3", { children: t3.step1Title }),
          /* @__PURE__ */ u3("p", { children: t3.step1Desc })
        ] }),
        /* @__PURE__ */ u3("div", { class: "fab-step-card", children: [
          /* @__PURE__ */ u3("h3", { children: t3.step2Title }),
          /* @__PURE__ */ u3("p", { children: t3.step2Desc })
        ] }),
        /* @__PURE__ */ u3("div", { class: "fab-step-card", children: [
          /* @__PURE__ */ u3("h3", { children: t3.step3Title }),
          /* @__PURE__ */ u3("p", { children: t3.step3Desc })
        ] })
      ] }),
      /* @__PURE__ */ u3("div", { style: "display: flex; flex-direction: column; align-items: center; gap: 10px;", children: [
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn fab-btn-primary",
            onClick: () => setShowWizard(true),
            children: [
              "+ ",
              t3.startSetup
            ]
          }
        ),
        /* @__PURE__ */ u3("div", { class: "fab-hint", style: "text-align: center;", children: t3.openMainTabHint })
      ] })
    ] }) }),
    !loading && snapshot && snapshot.bots.length > 0 && selectedBot && /* @__PURE__ */ u3("div", { class: "fab-main", children: [
      /* @__PURE__ */ u3("aside", { class: "fab-sidebar", "aria-label": "Bots", children: snapshot.bots.map((bot) => {
        const isSelected = bot.config.id === selectedBot.config.id;
        return /* @__PURE__ */ u3(
          "div",
          {
            class: `fab-bot-row ${isSelected ? "is-selected" : ""}`,
            role: "button",
            tabIndex: 0,
            onClick: () => setSelectedBotId(bot.config.id),
            onKeyDown: (e3) => {
              if (e3.key === "Enter" || e3.key === " ") {
                e3.preventDefault();
                setSelectedBotId(bot.config.id);
              }
            },
            children: [
              /* @__PURE__ */ u3("div", { class: "fab-avatar", children: bot.config.avatarDataUri ? /* @__PURE__ */ u3("img", { src: bot.config.avatarDataUri, alt: bot.config.name }) : /* @__PURE__ */ u3(BotStrokeIcon, { size: 17 }) }),
              /* @__PURE__ */ u3("div", { class: "fab-bot-meta", children: [
                /* @__PURE__ */ u3("div", { class: "fab-bot-name", children: bot.config.name }),
                /* @__PURE__ */ u3("div", { class: "fab-bot-status-line", children: [
                  /* @__PURE__ */ u3("span", { class: `fab-dot ${bot.runtime.state}` }),
                  /* @__PURE__ */ u3("span", { children: statusLabel(bot.runtime.state, t3) })
                ] })
              ] }),
              /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: "fab-switch",
                  role: "switch",
                  "aria-checked": bot.config.enabled,
                  "aria-label": bot.config.name,
                  onClick: (e3) => handleToggleBot(bot, e3),
                  children: /* @__PURE__ */ u3("span", { class: "fab-switch-thumb" })
                }
              )
            ]
          },
          bot.config.id
        );
      }) }),
      /* @__PURE__ */ u3("section", { class: "fab-detail", children: [
        /* @__PURE__ */ u3("div", { class: "fab-detail-header", children: [
          /* @__PURE__ */ u3("div", { class: "fab-detail-title-group", children: [
            /* @__PURE__ */ u3("div", { class: "fab-avatar", style: "width: 36px; height: 36px;", children: selectedBot.config.avatarDataUri ? /* @__PURE__ */ u3("img", { src: selectedBot.config.avatarDataUri, alt: selectedBot.config.name }) : /* @__PURE__ */ u3(BotStrokeIcon, { size: 18 }) }),
            /* @__PURE__ */ u3("div", { class: "fab-detail-title-text", children: [
              /* @__PURE__ */ u3("h2", { class: "fab-detail-title", children: selectedBot.config.name }),
              /* @__PURE__ */ u3("p", { class: "fab-detail-desc", children: selectedBot.config.description || `${selectedBot.config.domain.toUpperCase()} \xB7 ${selectedBot.config.appId}` })
            ] })
          ] }),
          /* @__PURE__ */ u3(ScrollRow, { align: "end", className: "fab-header-actions", children: [
            isDirty && /* @__PURE__ */ u3("span", { class: "fab-badge fab-badge-primary", children: t3.unsavedChanges }),
            /* @__PURE__ */ u3("span", { class: "fab-badge", children: [
              /* @__PURE__ */ u3("span", { class: `fab-dot ${selectedBot.runtime.state}` }),
              statusLabel(selectedBot.runtime.state, t3)
            ] }),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn fab-btn-sm",
                onClick: () => requestWorker("bots.reconnect", { id: selectedBot.config.id }),
                children: t3.reconnect
              }
            ),
            /* @__PURE__ */ u3(
              "button",
              {
                type: "button",
                class: "fab-btn fab-btn-primary fab-btn-sm",
                disabled: saving || !isDirty,
                onClick: handleSaveBot,
                children: saving ? t3.saving : t3.save
              }
            )
          ] })
        ] }),
        saveError && /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-danger", style: "margin: 8px 20px 0;", children: saveError }),
        /* @__PURE__ */ u3("nav", { class: "fab-tabs", role: "tablist", children: [
          ["overview", t3.tabOverview],
          ["rules", t3.tabRules],
          ["agent", t3.tabAgent],
          ["sessions", `${t3.tabSessions} (${botSessions.length})`],
          ["logs", t3.tabLogs]
        ].map(([tabId, label]) => /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": activeTab === tabId,
            class: `fab-tab ${activeTab === tabId ? "is-active" : ""}`,
            onClick: () => setActiveTab(tabId),
            children: label
          },
          tabId
        )) }),
        /* @__PURE__ */ u3("div", { class: "fab-tab-body", children: [
          activeTab === "overview" && /* @__PURE__ */ u3(S, { children: [
            selectedBot.runtime.lastError && /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-danger", children: [
              /* @__PURE__ */ u3("strong", { children: [
                statusLabel(selectedBot.runtime.state, t3),
                ": "
              ] }),
              selectedBot.runtime.lastError
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-kpi-grid", children: [
              /* @__PURE__ */ u3("div", { class: "fab-kpi", children: [
                /* @__PURE__ */ u3("div", { class: "fab-kpi-label", children: t3.todayMessages }),
                /* @__PURE__ */ u3("div", { class: "fab-kpi-value", children: selectedBot.stats.todayMessages })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-kpi", children: [
                /* @__PURE__ */ u3("div", { class: "fab-kpi-label", children: t3.successRate }),
                /* @__PURE__ */ u3("div", { class: "fab-kpi-value", children: selectedBot.stats.totalTasks === 0 ? "\u2014" : `${Math.round(selectedBot.stats.successTasks / selectedBot.stats.totalTasks * 100)}%` })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-kpi", children: [
                /* @__PURE__ */ u3("div", { class: "fab-kpi-label", children: t3.avgDuration }),
                /* @__PURE__ */ u3("div", { class: "fab-kpi-value", children: selectedBot.stats.totalTasks === 0 ? "\u2014" : `${(selectedBot.stats.avgDurationMs / 1e3).toFixed(1)}s` })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-kpi", children: [
                /* @__PURE__ */ u3("div", { class: "fab-kpi-label", children: t3.activeTasks }),
                /* @__PURE__ */ u3("div", { class: "fab-kpi-value", children: selectedBot.runtime.activeTasks })
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-card", children: [
              /* @__PURE__ */ u3("div", { class: "fab-card-header", children: /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.credentialsSection }) }),
              /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.botName }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      value: draftName,
                      onInput: (e3) => setDraftName(e3.currentTarget.value)
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.domain }),
                  /* @__PURE__ */ u3(
                    "select",
                    {
                      class: "fab-select",
                      value: draftDomain,
                      onChange: (e3) => setDraftDomain(e3.currentTarget.value),
                      children: [
                        /* @__PURE__ */ u3("option", { value: "feishu", children: t3.domainFeishu }),
                        /* @__PURE__ */ u3("option", { value: "lark", children: t3.domainLark })
                      ]
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.botDesc }),
                /* @__PURE__ */ u3(
                  "input",
                  {
                    class: "fab-input",
                    value: draftDesc,
                    placeholder: t3.botDescPlaceholder,
                    onInput: (e3) => setDraftDesc(e3.currentTarget.value)
                  }
                )
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label-nowrap", children: t3.appId }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      value: draftAppId,
                      onInput: (e3) => setDraftAppId(e3.currentTarget.value)
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label-nowrap", children: t3.appSecret }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      type: "password",
                      value: draftAppSecret,
                      placeholder: selectedBot.secrets.hasAppSecret ? `************ (${selectedBot.secrets.appSecretMasked})` : t3.appSecretPlaceholderNew,
                      onInput: (e3) => setDraftAppSecret(e3.currentTarget.value)
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label-nowrap", children: t3.verificationToken }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      type: "password",
                      value: draftVerificationToken,
                      placeholder: selectedBot.secrets.hasVerificationToken ? `************ (${selectedBot.secrets.verificationTokenMasked})` : t3.appSecretPlaceholderKeep,
                      onInput: (e3) => setDraftVerificationToken(e3.currentTarget.value)
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label-nowrap", children: t3.encryptKey }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      type: "password",
                      value: draftEncryptKey,
                      placeholder: selectedBot.secrets.hasEncryptKey ? `************ (${selectedBot.secrets.encryptKeyMasked})` : t3.appSecretPlaceholderKeep,
                      onInput: (e3) => setDraftEncryptKey(e3.currentTarget.value)
                    }
                  )
                ] })
              ] }),
              botTestResult && /* @__PURE__ */ u3("div", { class: `fab-alert ${botTestResult.ok ? "" : "fab-alert-danger"}`, children: botTestResult.ok ? `${t3.testSuccess}: ${botTestResult.botName ?? ""}` : `${t3.testFailed}: ${botTestResult.error ?? ""}` }),
              /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
                /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "fab-btn fab-btn-sm",
                    disabled: testingBot,
                    onClick: handleTestSelectedBot,
                    children: testingBot ? t3.testing : t3.testConnection
                  }
                ),
                /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "fab-btn fab-btn-danger fab-btn-sm",
                    onClick: () => setConfirmDeleteId(selectedBot.config.id),
                    children: t3.deleteBot
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-card", children: [
              /* @__PURE__ */ u3("div", { class: "fab-card-header", children: [
                /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.recentTasks }),
                botTasks.length > 0 && /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "fab-btn fab-btn-sm",
                    onClick: async () => {
                      await requestWorker("history.clear", {
                        botId: selectedBot.config.id
                      });
                      setSnapshot(
                        (prev) => prev ? {
                          ...prev,
                          recentTasks: prev.recentTasks.filter(
                            (x2) => x2.botId !== selectedBot.config.id
                          )
                        } : prev
                      );
                    },
                    children: t3.clearTasks
                  }
                )
              ] }),
              botTasks.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.noTasksYet }) : /* @__PURE__ */ u3("div", { children: botTasks.map((task) => /* @__PURE__ */ u3("div", { class: "fab-task-row", children: [
                /* @__PURE__ */ u3("div", { class: "fab-task-main", children: [
                  /* @__PURE__ */ u3("div", { class: "fab-task-title", children: task.promptPreview }),
                  /* @__PURE__ */ u3(
                    "div",
                    {
                      class: "fab-task-meta",
                      title: task.errorSummary ? task.errorSummary : void 0,
                      children: [
                        new Date(task.createdAt).toLocaleTimeString(),
                        " \xB7 ",
                        task.chatType,
                        task.errorSummary ? ` \xB7 ${task.errorSummary}` : ""
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ u3(
                  "span",
                  {
                    class: `fab-badge ${task.status === "error" ? "fab-badge-danger" : task.status === "success" ? "fab-badge-primary" : ""}`,
                    children: [
                      task.status,
                      " \xB7 ",
                      (task.durationMs / 1e3).toFixed(1),
                      "s"
                    ]
                  }
                )
              ] }, task.id)) })
            ] })
          ] }),
          activeTab === "rules" && /* @__PURE__ */ u3("div", { class: "fab-card", children: [
            /* @__PURE__ */ u3("div", { class: "fab-card-header", style: "gap: 10px;", children: [
              /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.systemPrompt }),
              /* @__PURE__ */ u3(ScrollRow, { align: "end", children: RULE_TEMPLATES.map((tpl) => /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: "fab-btn fab-btn-sm",
                  onClick: () => setDraftSystemPrompt(locale === "zh" ? tpl.promptZh : tpl.promptEn),
                  children: locale === "zh" ? tpl.nameZh : tpl.nameEn
                },
                tpl.id
              )) })
            ] }),
            /* @__PURE__ */ u3(
              "textarea",
              {
                class: "fab-textarea",
                style: "min-height: 260px;",
                value: draftSystemPrompt,
                placeholder: t3.systemPromptPlaceholder,
                onInput: (e3) => setDraftSystemPrompt(e3.currentTarget.value)
              }
            )
          ] }),
          activeTab === "agent" && /* @__PURE__ */ u3(S, { children: [
            /* @__PURE__ */ u3("div", { class: "fab-alert fab-alert-danger", children: t3.safetyRiskBanner }),
            /* @__PURE__ */ u3("div", { class: "fab-card", children: [
              /* @__PURE__ */ u3("div", { class: "fab-card-header", children: [
                /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.agentSection }),
                /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "fab-btn fab-btn-sm",
                    disabled: refreshingAgents,
                    onClick: handleRefreshAgents,
                    children: refreshingAgents ? t3.testing : t3.refreshAgents
                  }
                )
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.selectedAgent }),
                snapshot.agents.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.noAgentsDetected }) : /* @__PURE__ */ u3(
                  "select",
                  {
                    class: "fab-select",
                    value: draftAgentId,
                    onChange: (e3) => setDraftAgentId(e3.currentTarget.value),
                    children: snapshot.agents.map((ag) => /* @__PURE__ */ u3("option", { value: ag.id, disabled: !ag.available, children: [
                      ag.displayName,
                      " \u2014",
                      " ",
                      ag.available ? `${t3.agentAvailable}${ag.version ? ` (${ag.version})` : ""}` : `${t3.agentUnavailable}${ag.reason ? `: ${ag.reason}` : ""}`
                    ] }, ag.id))
                  }
                )
              ] }),
              selectedAgentInfo && /* @__PURE__ */ u3("div", { class: "fab-alert", children: [
                /* @__PURE__ */ u3("strong", { children: [
                  t3.agentLimitationLabel,
                  ": "
                ] }),
                /* @__PURE__ */ u3("span", { children: selectedAgentInfo.capabilities.supportsReadOnly ? `${t3.agentReadOnlySupported} (${selectedAgentInfo.capabilities.readOnlyMechanism ?? ""})` : t3.agentReadOnlyUnsupported }),
                selectedAgentInfo.capabilities.limitationNote && /* @__PURE__ */ u3("div", { class: "fab-hint", style: "margin-top: 4px;", children: selectedAgentInfo.capabilities.limitationNote })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.cwdLabel }),
                /* @__PURE__ */ u3("div", { style: "display: flex; gap: 8px; align-items: center;", children: [
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      style: "flex: 1; min-width: 0;",
                      value: draftCwd,
                      placeholder: snapshot.defaultCwd || t3.cwdPlaceholder,
                      onInput: (e3) => setDraftCwd(e3.currentTarget.value)
                    }
                  ),
                  snapshot.defaultCwd && /* @__PURE__ */ u3(
                    "button",
                    {
                      type: "button",
                      class: "fab-btn fab-btn-sm",
                      onClick: () => setDraftCwd(snapshot.defaultCwd),
                      children: t3.useWorkspaceCwd
                    }
                  )
                ] }),
                snapshot.workspaces.length > 0 && /* @__PURE__ */ u3(
                  "select",
                  {
                    class: "fab-select",
                    value: "",
                    onChange: (e3) => {
                      if (e3.currentTarget.value) setDraftCwd(e3.currentTarget.value);
                    },
                    children: [
                      /* @__PURE__ */ u3("option", { value: "", children: t3.pickWorkspace }),
                      snapshot.workspaces.map((ws) => /* @__PURE__ */ u3("option", { value: ws.path, children: [
                        ws.name,
                        ws.branch ? ` (${ws.branch})` : "",
                        " \u2014 ",
                        ws.path
                      ] }, ws.id))
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.safetySection }),
                /* @__PURE__ */ u3(
                  "select",
                  {
                    class: "fab-select",
                    value: draftSafetyMode,
                    onChange: (e3) => setDraftSafetyMode(e3.currentTarget.value),
                    children: [
                      /* @__PURE__ */ u3("option", { value: "confirm", children: t3.safetyConfirm }),
                      /* @__PURE__ */ u3("option", { value: "read-only", children: t3.safetyReadOnly }),
                      /* @__PURE__ */ u3("option", { value: "full", children: t3.safetyFull })
                    ]
                  }
                ),
                /* @__PURE__ */ u3("span", { class: "fab-hint", children: draftSafetyMode === "confirm" ? t3.safetyConfirmDesc : draftSafetyMode === "read-only" ? t3.safetyReadOnlyDesc : t3.safetyFullDesc })
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-card", children: [
              /* @__PURE__ */ u3("div", { class: "fab-card-header", children: /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.triggerSection }) }),
              /* @__PURE__ */ u3("div", { class: "fab-setting-list", children: [
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftReplyAllP2P,
                    onChange: setDraftReplyAllP2P,
                    label: t3.replyAllP2P,
                    hint: t3.replyAllP2PHint
                  }
                ),
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftGroupMention,
                    onChange: setDraftGroupMention,
                    label: t3.groupRequireMention,
                    hint: t3.groupRequireMentionHint
                  }
                ),
                /* @__PURE__ */ u3(
                  CheckboxRow,
                  {
                    checked: draftWhitelistOnly,
                    onChange: setDraftWhitelistOnly,
                    label: t3.whitelistOnly,
                    hint: t3.whitelistOnlyHint
                  }
                )
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.allowUsers }),
                  /* @__PURE__ */ u3(
                    "textarea",
                    {
                      class: "fab-textarea",
                      style: "min-height: 64px;",
                      value: draftAllowUsers,
                      onInput: (e3) => setDraftAllowUsers(e3.currentTarget.value)
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.allowChats }),
                  /* @__PURE__ */ u3(
                    "textarea",
                    {
                      class: "fab-textarea",
                      style: "min-height: 64px;",
                      value: draftAllowChats,
                      onInput: (e3) => setDraftAllowChats(e3.currentTarget.value)
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.denyUsers }),
                  /* @__PURE__ */ u3(
                    "textarea",
                    {
                      class: "fab-textarea",
                      style: "min-height: 54px;",
                      value: draftDenyUsers,
                      onInput: (e3) => setDraftDenyUsers(e3.currentTarget.value)
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.denyChats }),
                  /* @__PURE__ */ u3(
                    "textarea",
                    {
                      class: "fab-textarea",
                      style: "min-height: 54px;",
                      value: draftDenyChats,
                      onInput: (e3) => setDraftDenyChats(e3.currentTarget.value)
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.adminUsers }),
                /* @__PURE__ */ u3(
                  "textarea",
                  {
                    class: "fab-textarea",
                    style: "min-height: 50px;",
                    value: draftAdminUsers,
                    onInput: (e3) => setDraftAdminUsers(e3.currentTarget.value)
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-card", children: [
              /* @__PURE__ */ u3("div", { class: "fab-card-header", children: /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.replySection }) }),
              /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.replyStyle }),
                  /* @__PURE__ */ u3(
                    "select",
                    {
                      class: "fab-select",
                      value: draftReplyStyle,
                      onChange: (e3) => setDraftReplyStyle(e3.currentTarget.value),
                      children: [
                        /* @__PURE__ */ u3("option", { value: "stream", children: t3.replyStream }),
                        /* @__PURE__ */ u3("option", { value: "once", children: t3.replyOnce })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.timeoutSec }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      type: "number",
                      min: 10,
                      max: 600,
                      value: draftTimeoutSec,
                      onInput: (e3) => setDraftTimeoutSec(Number(e3.currentTarget.value))
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ u3("div", { class: "fab-field-row", children: [
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.maxConcurrency }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      type: "number",
                      min: 1,
                      max: 10,
                      value: draftMaxConcurrency,
                      onInput: (e3) => setDraftMaxConcurrency(Number(e3.currentTarget.value))
                    }
                  )
                ] }),
                /* @__PURE__ */ u3("div", { class: "fab-field", children: [
                  /* @__PURE__ */ u3("label", { class: "fab-label", children: t3.maxHistoryTurns }),
                  /* @__PURE__ */ u3(
                    "input",
                    {
                      class: "fab-input",
                      type: "number",
                      min: 1,
                      max: 50,
                      value: draftMaxHistoryTurns,
                      onInput: (e3) => setDraftMaxHistoryTurns(Number(e3.currentTarget.value))
                    }
                  )
                ] })
              ] })
            ] })
          ] }),
          activeTab === "sessions" && /* @__PURE__ */ u3("div", { class: "fab-card", children: [
            /* @__PURE__ */ u3("div", { class: "fab-card-header", children: [
              /* @__PURE__ */ u3("h3", { class: "fab-card-title", children: t3.tabSessions }),
              /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: "fab-btn fab-btn-danger fab-btn-sm",
                  disabled: botSessions.length === 0,
                  onClick: () => setConfirmClearSessions({ botId: selectedBot.config.id }),
                  children: t3.clearAllSessions
                }
              )
            ] }),
            botSessions.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.sessionsEmpty }) : /* @__PURE__ */ u3("div", { style: "display: flex; flex-direction: column; gap: 10px;", children: botSessions.map((sess) => /* @__PURE__ */ u3(
              "div",
              {
                class: "fab-alert",
                style: "display: flex; flex-direction: column; gap: 6px;",
                children: [
                  /* @__PURE__ */ u3("div", { class: "fab-row-between", children: [
                    /* @__PURE__ */ u3("div", { class: "fab-scroll-row", style: "min-width: 0;", children: [
                      /* @__PURE__ */ u3("strong", { children: sess.sessionKey }),
                      /* @__PURE__ */ u3("span", { class: "fab-badge", children: sess.chatType }),
                      /* @__PURE__ */ u3("span", { class: "fab-badge", children: [
                        Math.floor(sess.turns.length / 2),
                        " ",
                        t3.turnsCount
                      ] }),
                      sess.orcaSessionId && /* @__PURE__ */ u3("span", { class: "fab-badge fab-badge-primary", children: [
                        "Orca: ",
                        sess.orcaSessionId.slice(0, 8)
                      ] }),
                      sess.agentIdOverride && /* @__PURE__ */ u3("span", { class: "fab-badge fab-badge-primary", children: [
                        t3.sessionAgentOverride,
                        ": ",
                        sess.agentIdOverride
                      ] }),
                      sess.modelOverride && /* @__PURE__ */ u3("span", { class: "fab-badge fab-badge-primary", children: [
                        "Model: ",
                        sess.modelOverride
                      ] })
                    ] }),
                    /* @__PURE__ */ u3(
                      "button",
                      {
                        type: "button",
                        class: "fab-btn fab-btn-sm",
                        onClick: () => setConfirmClearSessions({
                          botId: selectedBot.config.id,
                          sessionKey: sess.sessionKey
                        }),
                        children: t3.clearSession
                      }
                    )
                  ] }),
                  /* @__PURE__ */ u3(SessionTarget, { botId: sess.botId, sessionKey: sess.sessionKey, t: t3, notify: showToast }),
                  /* @__PURE__ */ u3("div", { class: "fab-hint", children: [
                    t3.lastActive,
                    ": ",
                    new Date(sess.updatedAt).toLocaleString()
                  ] })
                ]
              },
              `${sess.botId}:${sess.sessionKey}`
            )) })
          ] }),
          activeTab === "logs" && /* @__PURE__ */ u3("div", { class: "fab-card", children: [
            /* @__PURE__ */ u3("div", { class: "fab-card-header", style: "gap: 10px;", children: [
              /* @__PURE__ */ u3(ScrollRow, { children: ["all", "info", "warn", "error"].map((lvl) => /* @__PURE__ */ u3(
                "button",
                {
                  type: "button",
                  class: `fab-btn fab-btn-sm ${logFilter === lvl ? "fab-btn-primary" : ""}`,
                  onClick: () => setLogFilter(lvl),
                  children: lvl === "all" ? t3.logsAll : lvl.toUpperCase()
                },
                lvl
              )) }),
              /* @__PURE__ */ u3("div", { class: "fab-row-end", style: "flex-shrink: 0;", children: [
                /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-sm", onClick: copyLogs, children: t3.logsCopy }),
                /* @__PURE__ */ u3(
                  "button",
                  {
                    type: "button",
                    class: "fab-btn fab-btn-sm",
                    onClick: async () => {
                      await requestWorker("logs.clear", {
                        botId: selectedBot.config.id
                      });
                      setSnapshot(
                        (prev) => prev ? {
                          ...prev,
                          logs: prev.logs.filter((l3) => l3.botId !== selectedBot.config.id)
                        } : prev
                      );
                    },
                    children: t3.logsClear
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ u3("div", { class: "fab-log-box", ref: logBoxRef, children: filteredLogs.length === 0 ? /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.logsEmpty }) : filteredLogs.map((entry) => /* @__PURE__ */ u3(
              "div",
              {
                class: `fab-log-line ${entry.level === "error" ? "fab-log-level-error" : ""}`,
                children: [
                  /* @__PURE__ */ u3("span", { class: "fab-log-time", children: new Date(entry.timestamp).toLocaleTimeString() }),
                  /* @__PURE__ */ u3("span", { children: [
                    "[",
                    entry.level.toUpperCase(),
                    "][",
                    entry.scope,
                    "] ",
                    entry.message
                  ] })
                ]
              },
              entry.id
            )) })
          ] })
        ] })
      ] })
    ] }),
    showWizard && /* @__PURE__ */ u3(
      AddBotWizard,
      {
        t: t3,
        locale,
        agents: snapshot?.agents ?? [],
        defaultCwd: snapshot?.defaultCwd ?? "",
        onClose: () => setShowWizard(false),
        onTest: (input) => requestWorker("bots.testConnection", input),
        onCreate: handleCreateBot
      }
    ),
    confirmDeleteId && /* @__PURE__ */ u3("div", { class: "fab-modal-backdrop", role: "dialog", "aria-modal": "true", children: /* @__PURE__ */ u3("div", { class: "fab-modal", style: "max-width: 380px;", children: [
      /* @__PURE__ */ u3("strong", { children: t3.deleteConfirmTitle }),
      /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.deleteConfirmDesc }),
      /* @__PURE__ */ u3("div", { class: "fab-row-end", children: [
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn", onClick: () => setConfirmDeleteId(null), children: t3.cancel }),
        /* @__PURE__ */ u3("button", { type: "button", class: "fab-btn fab-btn-danger", onClick: handleConfirmDelete, children: t3.confirmDelete })
      ] })
    ] }) }),
    confirmClearSessions && /* @__PURE__ */ u3("div", { class: "fab-modal-backdrop", role: "dialog", "aria-modal": "true", children: /* @__PURE__ */ u3("div", { class: "fab-modal", style: "max-width: 380px;", children: [
      /* @__PURE__ */ u3("strong", { children: t3.clearSessionsConfirmTitle }),
      /* @__PURE__ */ u3("div", { class: "fab-hint", children: t3.clearSessionsConfirmDesc }),
      /* @__PURE__ */ u3("div", { class: "fab-row-end", children: [
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn",
            onClick: () => setConfirmClearSessions(null),
            children: t3.cancel
          }
        ),
        /* @__PURE__ */ u3(
          "button",
          {
            type: "button",
            class: "fab-btn fab-btn-danger",
            onClick: handleConfirmClearSessions,
            children: t3.confirmClear
          }
        )
      ] })
    ] }) }),
    toast && /* @__PURE__ */ u3("div", { class: "fab-toast", role: "status", "aria-live": "polite", children: toast })
  ] });
}
__name(App, "App");

// src/panel/index.tsx
if (typeof window !== "undefined" && window.orca) {
  window.orca.on("theme", ({ colorScheme }) => {
    document.documentElement.dataset.theme = colorScheme;
  });
  if (window.orca.document) {
    void window.orca.document.get().catch(() => void 0);
  }
}
var root = document.getElementById("root");
if (root) {
  R(/* @__PURE__ */ u3(App, {}), root);
}
