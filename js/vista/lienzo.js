var Lienzo = {
  esc: 50, 

  iniciar: function () {
    var L = this;
    L.c = document.getElementById("lienzo");
    L.g = L.c.getContext("2d");
    L.ajustar();
    window.addEventListener("resize", function () { L.ajustar(); Interfaz.actualizar(); });
    L.c.addEventListener("wheel", function (e) {
      e.preventDefault();
      L.esc = Math.min(200, Math.max(12, L.esc * (e.deltaY < 0 ? 1.1 : 0.9)));
      Interfaz.actualizar();
    }, { passive: false });
  },
  ajustar: function () {
    this.c.width = this.c.clientWidth; this.c.height = this.c.clientHeight;
    this.ox = this.c.width / 2; this.oy = this.c.height / 2;
  },
  px: function (x) { return this.ox + x * this.esc; },
  py: function (y) { return this.oy - y * this.esc; },
  mx: function (p) { return (p - this.ox) / this.esc; },
  my: function (p) { return (this.oy - p) / this.esc; },

  E: function (px, py) {
    return Fisica.campo({ x: this.mx(px) * this.S.ll, y: this.my(py) * this.S.ll }, this.S.si);
  },
  nivel: function (mag) {
    if (mag <= 0) return 0;
    return Math.min(1, Math.max(0, (Math.log10(mag) - this.ref + 2) / 4));
  },
  color: function (t, a) { return "hsla(" + (250 - 230 * t) + ",90%," + (45 + 10 * t) + "%," + a + ")"; },

  flecha: function (x1, y1, x2, y2, col, w, cab) {
    var g = this.g, a = Math.atan2(y2 - y1, x2 - x1), h = cab || Math.max(7, w * 3);
    g.strokeStyle = g.fillStyle = col; g.lineWidth = w;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.beginPath(); g.moveTo(x2, y2);
    g.lineTo(x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45));
    g.lineTo(x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45));
    g.fill();
  },

  dibujar: function (S) {
    var D = S.modo === "2D", n = S.si.length;
    this.S = S;
    var qm = Math.max.apply(null, S.si.map(function (c) { return Math.abs(c.q); }).concat(1e-30));
    this.ref = Math.log10(K * qm / (S.ll * S.ll));
    this.vref = K * qm / S.ll; 
    this.g.clearRect(0, 0, this.c.width, this.c.height);
    if (D && S.opc.mapa && n) this.mapa();
    else if (D && S.opc.volt && n) this.mapaV();
    this.ejes();
    if (S.opc.vec && n) this.vectores();
    if (D && S.opc.lin && n) this.lineas();
    if (D && n && S.equis.length) this.dibujarEquis();
    if (S.F && S.opc.fza) this.fuerzas();
    if (S.cinta) this.dibujarCinta();
    this.sensores();
    this.cargas();
  },

  mapa: function () {
    var g = this.g, p = 10, x, y;
    for (x = 0; x < this.c.width; x += p) for (y = 0; y < this.c.height; y += p) {
      g.fillStyle = this.color(this.nivel(this.E(x + p / 2, y + p / 2).mag), 0.5);
      g.fillRect(x, y, p, p);
    }
  },

  ejes: function () {
    var g = this.g, W = this.c.width, H = this.c.height, D = this.S.modo === "2D", u = this.S.ul, L = this, i, v;
    var paso = [0.25, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].find(function (s) { return s * L.esc >= 50; }) || 1000;
    g.font = "11px 'Segoe UI', sans-serif"; g.lineWidth = 1;
    g.textAlign = "center"; g.textBaseline = "top";
    for (i = Math.ceil(this.mx(0) / paso); i <= Math.floor(this.mx(W) / paso); i++) {
      v = i * paso;
      if (this.S.opc.grid && D) { g.strokeStyle = "#17233f"; g.beginPath(); g.moveTo(this.px(v), 0); g.lineTo(this.px(v), H); g.stroke(); }
      g.strokeStyle = "#5b6f96"; g.beginPath(); g.moveTo(this.px(v), this.oy - 4); g.lineTo(this.px(v), this.oy + 4); g.stroke();
      g.fillStyle = "#8da2c8"; if (v) g.fillText(+v.toFixed(2), this.px(v), this.oy + 8);
    }
    if (D) {
      g.textAlign = "right"; g.textBaseline = "middle";
      for (i = Math.ceil(this.my(H) / paso); i <= Math.floor(this.my(0) / paso); i++) {
        v = i * paso;
        if (this.S.opc.grid) { g.strokeStyle = "#17233f"; g.beginPath(); g.moveTo(0, this.py(v)); g.lineTo(W, this.py(v)); g.stroke(); }
        g.strokeStyle = "#5b6f96"; g.beginPath(); g.moveTo(this.ox - 4, this.py(v)); g.lineTo(this.ox + 4, this.py(v)); g.stroke();
        g.fillStyle = "#8da2c8"; if (v) g.fillText(+v.toFixed(2), this.ox - 9, this.py(v));
      }
    }
    g.strokeStyle = "#5b6f96"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, this.oy); g.lineTo(W, this.oy); g.stroke();
    if (D) { g.beginPath(); g.moveTo(this.ox, 0); g.lineTo(this.ox, H); g.stroke(); }
    g.fillStyle = "#cbd5e1"; g.font = "bold 12px 'Segoe UI', sans-serif";
    g.textAlign = "right"; g.textBaseline = "bottom"; g.fillText("x (" + u + ")", W - 10, this.oy - 8);
    if (D) { g.textAlign = "left"; g.textBaseline = "top"; g.fillText("y (" + u + ")", this.ox + 10, 70); }
  },

  vectores: function () {
    var D = this.S.modo === "2D", p = 50, len = 18, x, y, e, ux, uy, col;
    for (x = this.ox % p; x < this.c.width; x += p)
      for (y = D ? this.oy % p : this.oy; y < this.c.height; y += D ? p : 1e9) {
        e = this.E(x, y);
        if (!e.mag) continue;
        ux = e.ex / e.mag; uy = -e.ey / e.mag;
        col = (this.S.opc.mapa || this.S.opc.volt) ? "rgba(255,255,255,.85)" : this.color(this.nivel(e.mag), 0.9);
        this.flecha(x - ux * len / 2, y - uy * len / 2, x + ux * len / 2, y + uy * len / 2, col, 1.5, 5);
      }
  },

  lineas: function () {
    var S = this.S, g = this.g, L = this, W = this.c.width, H = this.c.height;
    var dir = S.si.some(function (c) { return c.q > 0; }) ? 1 : -1;
    var qmax = Math.max.apply(null, S.si.map(function (c) { return Math.abs(c.q); }));
    S.cs.forEach(function (c, i) {
      var q = S.si[i].q;
      if (q * dir <= 0) return;
      var nl = Math.max(6, Math.round(16 * Math.abs(q) / qmax));
      for (var k = 0; k < nl; k++) {
        var ang = 2 * Math.PI * k / nl, x = L.px(c.x) + 11 * Math.cos(ang), y = L.py(c.y) - 11 * Math.sin(ang), pts = [[x, y]];
        for (var s = 0; s < 2500; s++) {
          var e = L.E(x, y);
          if (!e.mag) break;
          x += dir * e.ex / e.mag * 3; y -= dir * e.ey / e.mag * 3;
          if (x < -20 || y < -20 || x > W + 20 || y > H + 20) break;
          if (S.cs.some(function (o) { return Math.hypot(L.px(o.x) - x, L.py(o.y) - y) < 9; })) break;
          pts.push([x, y]);
        }
        g.strokeStyle = "rgba(226,232,240,.55)"; g.lineWidth = 1.2;
        g.beginPath();
        pts.forEach(function (p, j) { j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); });
        g.stroke();
        if (pts.length > 40) {
          var m = pts.length >> 1, a0 = pts[m - 1], a1 = pts[m + 1];
          if (dir > 0) L.flecha(a0[0], a0[1], a1[0], a1[1], "rgba(226,232,240,.85)", 1, 7);
          else L.flecha(a1[0], a1[1], a0[0], a0[1], "rgba(226,232,240,.85)", 1, 7);
        }
      }
    });
  },

  V: function (px, py) {
    return Fisica.potencial({ x: this.mx(px) * this.S.ll, y: this.my(py) * this.S.ll }, this.S.si);
  },
  pyc: function (y) { return this.py(y) + (this.S && this.S.modo !== "2D" ? 40 : 0); },

  mapaV: function () {
    var g = this.g, p = 10, x, y, v, t;
    for (x = 0; x < this.c.width; x += p) for (y = 0; y < this.c.height; y += p) {
      v = this.V(x + p / 2, y + p / 2);
      t = Math.min(1, Math.log10(1 + Math.abs(v) / (this.vref / 10)) / 3);
      g.fillStyle = (v >= 0 ? "rgba(239,68,68," : "rgba(59,130,246,") + (0.06 + 0.55 * t) + ")";
      g.fillRect(x, y, p, p);
    }
  },

  trazarEquipotencial: function (sd) {
    var L = this, W = this.c.width, H = this.c.height, S = this.S;
    var x0 = this.px(sd.x), y0 = this.py(sd.y), V0 = this.V(x0, y0);
    var tramo = function (dir) {
      var x = x0, y = y0, pts = [], lejos = false, e, d;
      for (var s = 0; s < 1500; s++) {
        e = L.E(x, y);
        if (!e.mag) break;
        x += dir * e.ey / e.mag * 3; y += dir * e.ex / e.mag * 3;
        e = L.E(x, y);
        if (!e.mag) break;
        d = Math.max(-3, Math.min(3, (L.V(x, y) - V0) / e.mag / S.ll * L.esc));
        x += e.ex / e.mag * d; y -= e.ey / e.mag * d;
        if (x < -20 || y < -20 || x > W + 20 || y > H + 20) break;
        if (S.cs.some(function (o) { return Math.hypot(L.px(o.x) - x, L.py(o.y) - y) < 6; })) break;
        pts.push([x, y]);
        if (Math.hypot(x - x0, y - y0) > 10) lejos = true;
        else if (lejos) return { pts: pts, cerrado: true };
      }
      return { pts: pts, cerrado: false };
    };
    var a = tramo(1);
    return a.cerrado ? [[x0, y0]].concat(a.pts) : tramo(-1).pts.reverse().concat([[x0, y0]], a.pts);
  },

  dibujarEquis: function () {
    var S = this.S, g = this.g, L = this;
    S.equis.forEach(function (sd) {
      var pts = L.trazarEquipotencial(sd), X = L.px(sd.x), Y = L.py(sd.y);
      var t = Resultados.sci(Fisica.potencial({ x: sd.x * S.ll, y: sd.y * S.ll }, S.si), 3) + " V";
      g.strokeStyle = "#22d3ee"; g.lineWidth = 2; g.beginPath();
      pts.forEach(function (p, j) { j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); });
      g.stroke();
      g.font = "bold 11px 'Segoe UI', sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
      g.fillStyle = "#0b1120cc"; g.fillRect(X + 8, Y - 23, g.measureText(t).width + 8, 17);
      g.fillStyle = "#22d3ee"; g.beginPath(); g.arc(X, Y, 4, 0, 7); g.fill();
      g.fillStyle = "#67e8f9"; g.fillText(t, X + 12, Y - 14);
    });
  },

  dibujarCinta: function () {
    var S = this.S, g = this.g, a = S.cinta.a, b = S.cinta.b, L = this;
    var x1 = this.px(a.x), y1 = this.pyc(a.y), x2 = this.px(b.x), y2 = this.pyc(b.y);
    var t = "d = " + +Math.hypot(b.x - a.x, b.y - a.y).toFixed(3) + " " + S.ul;
    g.strokeStyle = "#fde047"; g.lineWidth = 2; g.setLineDash([6, 4]);
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]);
    [[x1, y1], [x2, y2]].forEach(function (p) {
      g.fillStyle = "#0b1120"; g.beginPath(); g.arc(p[0], p[1], 7, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(p[0] - 11, p[1]); g.lineTo(p[0] + 11, p[1]); g.moveTo(p[0], p[1] - 11); g.lineTo(p[0], p[1] + 11); g.stroke();
    });
    g.font = "bold 12px 'Segoe UI', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 16, w = g.measureText(t).width + 12;
    g.fillStyle = "#0b1120dd"; g.fillRect(mx - w / 2, my - 10, w, 20);
    g.fillStyle = "#fde047"; g.fillText(t, mx, my);
  },

  fuerzas: function () {
    var S = this.S, g = this.g, F = S.F, c = S.cs[S.o], L = this, D = S.modo === "2D";
    var ox = this.px(c.x), oy = this.py(c.y);
    var k = 110 / Math.max.apply(null, F.ind.map(function (f) { return f.mag; }).concat(F.mag, 1e-30));
    F.ind.forEach(function (f, idx) {
      var dy = D ? 0 : -(idx + 1) * 22;
      L.flecha(ox, oy + dy, ox + f.fx * k, oy + dy - f.fy * k, "#a78bfa", 2);
      g.fillStyle = "#c4b5fd"; g.font = "11px 'Segoe UI', sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
      g.fillText("F" + (f.j + 1) + "→" + (S.o + 1), ox + f.fx * k + 6, oy + dy - f.fy * k - 8);
    });
    if (F.mag > 0) {
      var tx = ox + F.fx * k, ty = oy - F.fy * k;
      if (D) { 
        g.setLineDash([4, 4]); g.lineWidth = 1; g.strokeStyle = "#fbbf24";
        g.beginPath(); g.moveTo(ox, oy); g.lineTo(tx, oy); g.lineTo(tx, ty); g.stroke(); g.setLineDash([]);
      }
      L.flecha(ox, oy, tx, ty, "#10b981", 4);
      g.fillStyle = "#34d399"; g.font = "bold 12px 'Segoe UI', sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
      g.fillText("F neta", tx + 8, ty + 12);
    }
  },

  sensores: function () {
    var S = this.S, g = this.g, L = this;
    S.ss.forEach(function (s, i) {
      var X = L.px(s.x), Y = L.py(s.y);
      g.textAlign = "left"; g.textBaseline = "middle";
      if (s.E && s.E.mag > 0) {
        var ux = s.E.ex / s.E.mag, uy = -s.E.ey / s.E.mag;
        L.flecha(X, Y, X + ux * 60, Y + uy * 60, "#f59e0b", 3);
        g.fillStyle = "#fbbf24"; g.font = "11px 'Segoe UI', sans-serif";
        g.fillText("|E| = " + s.E.mag.toExponential(2) + " N/C", X + ux * 60 + 8, Y + uy * 60);
      }
      g.fillStyle = "#fbbf24"; g.strokeStyle = "#0b1120"; g.lineWidth = 2;
      g.beginPath(); g.arc(X, Y, 6, 0, 7); g.fill(); g.stroke();
      g.font = "bold 12px 'Segoe UI', sans-serif"; g.fillText("P" + (i + 1), X + 9, Y - 12);
    });
  },

  cargas: function () {
    var S = this.S, g = this.g, L = this;
    S.cs.forEach(function (c, i) {
      var X = L.px(c.x), Y = L.py(c.y);
      var col = c.q > 0 ? "#ef4444" : c.q < 0 ? "#3b82f6" : "#64748b", sym = c.q > 0 ? "+" : c.q < 0 ? "−" : "0";
      g.beginPath(); g.arc(X, Y, 24, 0, 7); g.fillStyle = col + "33"; g.fill();
      g.beginPath(); g.arc(X, Y, 16, 0, 7); g.fillStyle = col; g.fill();
      g.fillStyle = "#fff"; g.font = "bold 20px 'Segoe UI', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(sym, X, Y + 1);
      g.font = "bold 12px 'Segoe UI', sans-serif"; g.fillStyle = "#e2e8f0";
      g.fillText("q" + (i + 1) + " = " + c.q + " " + S.uq, X, Y + 36);
      if (i === S.o) {
        g.setLineDash([4, 4]); g.strokeStyle = "#fff"; g.lineWidth = 1.5;
        g.beginPath(); g.arc(X, Y, 30, 0, 7); g.stroke(); g.setLineDash([]);
      }
    });
  }
};
if (typeof module !== "undefined") module.exports = Lienzo;
