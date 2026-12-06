var Resultados = {
  sci: function (x, d) {
    d = d || 4;
    if (!x || !isFinite(x)) return "0";
    var e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e);
    if (+Math.abs(m).toPrecision(d) >= 10) { m /= 10; e++; }
    if (e >= -2 && e <= 3) return String(+x.toPrecision(d));
    var s = String(e).replace(/./g, function (ch) { return ch === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[+ch]; });
    return m.toPrecision(d) + " × 10" + s;
  },
  n: function (x, d) { var s = this.sci(x, d); return x < 0 ? "(" + s + ")" : s; },
  val: function (x, u, d) { return this.sci(x, d) + ' <span class="u">' + u + "</span>"; },
  fila: function (l, v) { return '<div class="r"><span>' + l + "</span><b>" + v + "</b></div>"; },
  paso: function (t) { return "<div>" + t + "</div>"; },
  color: function (q) { return q > 0 ? "#ef4444" : q < 0 ? "#3b82f6" : "#64748b"; },
  sentido: function (v) { return v === 0 ? "sin componente" : v > 0 ? "hacia +x (derecha)" : "hacia −x (izquierda)"; },

  angulo: function (D, mag, x, ang) { return mag === 0 ? null : D ? ang : (x > 0 ? 0 : 180); },
  direccion: function (D, mag, x, ang, nulo) { return mag === 0 ? nulo : D ? "θ = " + ang.toFixed(1) + "° respecto a +x" : this.sentido(x); },

  flecha: function (ang, col) {
    var g = ang === null ? "" : '<g transform="rotate(' + (-ang) + ')" stroke="' + col + '" fill="' + col + '"><line x1="-12" x2="9" stroke-width="3"/><path d="M15 0L6-6V6z" stroke="none"/></g>';
    return '<svg class="brujula" viewBox="-22 -22 44 44"><circle r="20" fill="none" stroke="#2a3a5c"/>' + g + "</svg>";
  },
  resumen: function (eti, v, u, det, chips, ang, col) {
    return '<div class="resumen" style="border-left-color:' + col + '"><div><div class="eti">' + eti + '</div><div class="gran">' + this.val(v, u) +
      '</div><div class="det">' + det + "</div>" + (chips ? '<div class="chips">' + chips + "</div>" : "") + "</div>" + this.flecha(ang, col) + "</div>";
  },

  medicion: function (c, cinta, equis) {
    var R = this, D = c.D, h = '<section class="bloque"><h3>Mediciones</h3>';
    if (cinta) {
      var dx = cinta.b.x - cinta.a.x, dy = cinta.b.y - cinta.a.y, d = Math.hypot(dx, dy);
      h += '<div class="tarjeta"><div class="cab"><span><i class="pt" style="background:#fde047"></i>Cinta métrica</span></div>' +
        R.fila("Distancia d", R.val(d, c.ul)) + R.fila("Equivale a", R.val(d * c.ll, "m"));
      if (c.proc) h += '<div class="pasos">' + R.paso(D ? "d = √(Δx² + Δy²) = √(" + R.n(dx) + "² + " + R.n(dy) + "²) = " + R.sci(d) + " " + c.ul : "d = |Δx| = |" + R.sci(dx) + "| = " + R.sci(d) + " " + c.ul) + "</div>";
      h += "</div>";
    }
    equis.forEach(function (q, k) {
      h += '<div class="tarjeta"><div class="cab"><span><i class="pt" style="background:#22d3ee"></i>Equipotencial ' + (k + 1) + "</span></div>" +
        R.fila("Pasa por", "(" + q.x.toFixed(2) + ", " + q.y.toFixed(2) + ") " + c.ul) +
        R.fila("Potencial V", R.val(Fisica.potencial({ x: q.x * c.ll, y: q.y * c.ll }, c.si), "V")) + "</div>";
    });
    return h + "</section>";
  },

  errores: function (err) {
    return '<section class="bloque"><div class="tarjeta aviso-err"><div class="cab"><span>Revisa los datos</span></div>' +
      err.map(function (e) { return "<p>" + e + "</p>"; }).join("") + "</div></section>";
  },

  fuerzas: function (c, f) {
    var R = this, D = c.D, o = c.obj, to = c.si[o];
    var h = '<section class="bloque"><h3>Fuerza sobre q' + (o + 1) + " (" + c.cargas[o].q + " " + c.uq + ")</h3>";
    h += R.resumen("Fuerza neta", f.mag, "N", R.direccion(D, f.mag, f.fx, f.ang, "Equilibrio: la fuerza neta es nula"),
      D ? "<span>ΣFx = " + R.val(f.fx, "N", 3) + "</span><span>ΣFy = " + R.val(f.fy, "N", 3) + "</span>" : "",
      R.angulo(D, f.mag, f.fx, f.ang), "#10b981");

    f.ind.forEach(function (g) {
      var so = c.si[g.j], q = c.cargas[g.j], dx = to.x - so.x, dy = to.y - so.y, sg = g.rep ? "+" : "−";
      h += '<div class="tarjeta"><div class="cab"><span><i class="pt" style="background:' + R.color(q.q) + '"></i>q' + (g.j + 1) + " sobre q" + (o + 1) +
        '</span><span class="tag ' + (g.rep ? "rep" : "atr") + '">' + (g.rep ? "repulsiva" : "atractiva") + "</span></div>";
      h += R.fila("Distancia r", R.val(g.r / c.ll, c.ul)) + R.fila("Magnitud |F|", R.val(g.mag, "N"));
      h += D ? R.fila("Componente Fx", R.val(g.fx, "N")) + R.fila("Componente Fy", R.val(g.fy, "N")) : R.fila("Sentido", R.sentido(g.fx));
      if (c.proc) {
        h += '<div class="pasos">' +
          R.paso(D ? "r = √(Δx² + Δy²) = √(" + R.n(dx) + "² + " + R.n(dy) + "²) = " + R.sci(g.r) + " m" : "r = |Δx| = |" + R.sci(dx) + "| = " + R.sci(g.r) + " m") +
          R.paso("F = k·|q₁q₂| / r² = (8.99 × 10⁹)·|" + R.n(to.q) + "·" + R.n(so.q) + "| / (" + R.sci(g.r) + ")² = " + R.sci(g.mag) + " N") +
          R.paso("Fx = " + sg + "F·(x₁ − x₂)/r = " + sg + "(" + R.sci(g.mag) + ")(" + R.sci(dx) + ")/(" + R.sci(g.r) + ") = " + R.sci(g.fx) + " N") +
          (D ? R.paso("Fy = " + sg + "F·(y₁ − y₂)/r = " + sg + "(" + R.sci(g.mag) + ")(" + R.sci(dy) + ")/(" + R.sci(g.r) + ") = " + R.sci(g.fy) + " N") : "") + "</div>";
      }
      h += "</div>";
    });

    if (c.proc) {
      var sum = function (k) { return "ΣF" + k + " = " + f.ind.map(function (g) { return R.n(g["f" + k]); }).join(" + ") + " = " + R.sci(f["f" + k]) + " N"; };
      h += '<div class="tarjeta"><div class="cab"><span>Suma vectorial</span></div><div class="pasos">' + R.paso(sum("x")) +
        (D ? R.paso(sum("y")) + R.paso("|F| = √(ΣFx² + ΣFy²) = √(" + R.n(f.fx) + "² + " + R.n(f.fy) + "²) = " + R.sci(f.mag) + " N") +
             R.paso("θ = atan2(ΣFy, ΣFx) = " + f.ang.toFixed(1) + "°") : "") + "</div></div>";
    }
    return h + "</section>";
  },

  campos: function (c, lista) {
    var R = this, D = c.D, h = '<section class="bloque"><h3>Campo eléctrico en los puntos</h3>';
    lista.forEach(function (it, k) {
      var s = it.s, E = it.E, p = { x: s.x * c.ll, y: s.y * c.ll };
      h += '<div class="tarjeta"><div class="cab"><span><i class="pt" style="background:#fbbf24"></i>P' + (k + 1) + " (" + s.x + (D ? ", " + s.y : "") + ") " + c.ul + "</span></div>";
      if (!E) { h += '<p class="aviso">El punto coincide con q' + (it.en + 1) + ": el campo no se calcula ahí. Muévelo a otra posición.</p></div>"; return; }
      h += R.resumen("Campo total", E.mag, "N/C", R.direccion(D, E.mag, E.ex, E.ang, "Campo nulo en este punto"), "", R.angulo(D, E.mag, E.ex, E.ang), "#f59e0b");
      h += R.fila("Componente Ex", R.val(E.ex, "N/C")) + (D ? R.fila("Componente Ey", R.val(E.ey, "N/C")) : "");
      h += R.fila("Potencial V", R.val(Fisica.potencial(p, c.si), "V"));
      h += R.fila("Fuerza sobre +1 nC (F = qE)", R.val(E.mag * 1e-9, "N"));
      if (c.proc) {
        var parts = c.si.map(function (q, j) { return { j: j, q: q, r: Fisica.dist(p, q), e: Fisica.campo(p, [q]) }; });
        var sum = function (k) { return "E" + k + " = " + parts.map(function (a) { return R.n(a.e["e" + k]); }).join(" + ") + " = " + R.sci(E["e" + k]) + " N/C"; };
        h += '<div class="pasos">' + parts.map(function (a) {
          return R.paso("q" + (a.j + 1) + ": r = " + R.sci(a.r) + " m, E = k|q|/r² = " + R.sci(a.e.mag) + " N/C (" + (a.q.q > 0 ? "se aleja de ella" : a.q.q < 0 ? "apunta hacia ella" : "sin efecto") + ")") +
            R.paso("&nbsp;&nbsp;E" + (a.j + 1) + "x = " + R.sci(a.e.ex) + (D ? ",  E" + (a.j + 1) + "y = " + R.sci(a.e.ey) : ""));
        }).join("") + R.paso(sum("x")) + (D ? R.paso(sum("y")) + R.paso("|E| = √(Ex² + Ey²) = " + R.sci(E.mag) + " N/C") : "") +
          R.paso("V = k·Σ q/r = (8.99 × 10⁹)·(" + parts.map(function (a) { return R.n(a.q.q) + "/" + R.sci(a.r); }).join(" + ") + ") = " + R.sci(Fisica.potencial(p, c.si)) + " V") + "</div>";
      }
      h += "</div>";
    });
    return h + "</section>";
  }
};
if (typeof module !== "undefined") module.exports = Resultados;
