var K = 8.99e9;
var UNIDADES = {
  q: { nC: 1e-9, "µC": 1e-6, mC: 1e-3, C: 1 },
  l: { m: 1, cm: 0.01 }
};

var Fisica = {
  dist: function (a, b) { return Math.hypot(b.x - a.x, b.y - a.y); },

  fuerzaEntre: function (t, o) {
    var r = this.dist(t, o);
    var mag = K * Math.abs(t.q * o.q) / (r * r);
    var s = Math.sign(t.q * o.q); 
    return { r: r, mag: mag, rep: s > 0, fx: s * mag * (t.x - o.x) / r, fy: s * mag * (t.y - o.y) / r };
  },

  fuerzaNeta: function (i, cs) {
    var res = { fx: 0, fy: 0, ind: [] };
    cs.forEach(function (c, j) {
      if (j === i) return; 
      var f = Fisica.fuerzaEntre(cs[i], c);
      f.j = j; res.ind.push(f); res.fx += f.fx; res.fy += f.fy;
    });
    res.mag = Math.hypot(res.fx, res.fy);
    res.ang = Math.atan2(res.fy, res.fx) * 180 / Math.PI;
    return res;
  },

  campo: function (p, cs) {
    var ex = 0, ey = 0;
    cs.forEach(function (c) {
      var r = Fisica.dist(p, c);
      if (r < 1e-9) return;
      var e = K * c.q / (r * r * r);
      ex += e * (p.x - c.x); ey += e * (p.y - c.y);
    });
    return { ex: ex, ey: ey, mag: Math.hypot(ex, ey), ang: Math.atan2(ey, ex) * 180 / Math.PI };
  },

  potencial: function (p, cs) {
    var v = 0;
    cs.forEach(function (c) { var r = Fisica.dist(p, c); if (r >= 1e-9) v += K * c.q / r; });
    return v;
  }
};

if (typeof module !== "undefined") module.exports = { K: K, UNIDADES: UNIDADES, Fisica: Fisica };
