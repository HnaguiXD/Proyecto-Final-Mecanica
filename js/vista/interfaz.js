var Interfaz = {
  modo: "2D", uq: "nC", ul: "m", obj: 0, cargas: [], sensores: [], equis: [], cinta: null, herr: null,
  opc: { vec: true, lin: true, mapa: false, fza: true, grid: true, proc: true, volt: false },

  iniciar: function () {
    var I = this, p = document.getElementById("panel"), drag = null, cv;
    Lienzo.iniciar(); cv = Lienzo.c;
    this.caso(1);

    p.addEventListener("input", function (e) { 
      var d = e.target.dataset; if (!d.t) return;
      var v = parseFloat(e.target.value);
      (d.t === "c" ? I.cargas : I.sensores)[d.i][d.k] = v;
      e.target.classList.toggle("err", isNaN(v));
      I.actualizar();
    });
    p.addEventListener("change", function (e) {
      var t = e.target;
      if (t.id === "modo") {
        I.modo = t.value;
        if (I.modo === "1D") {
          I.cargas.concat(I.sensores).forEach(function (o) { o.y = 0; });
          I.equis = []; I.herr = null;
          if (I.cinta) I.cinta.a.y = I.cinta.b.y = 0;
        }
        I.panel();
      } else if (t.id === "uq" || t.id === "ul") { I[t.id] = t.value; I.panel(); }
      else if (t.id === "obj") I.obj = +t.value;
      else if (t.dataset.o) {
        I.opc[t.dataset.o] = t.checked;
        if (t.checked && t.dataset.o === "mapa") I.opc.volt = false; 
        if (t.checked && t.dataset.o === "volt") I.opc.mapa = false;
        if (t.dataset.o === "mapa" || t.dataset.o === "volt") I.panel();
      }
      I.actualizar();
    });
    p.addEventListener("click", function (e) {
      var d = e.target.dataset, a = d.a, i = +d.i, r = Math.random, D = I.modo === "2D";
      if (!a) return;
      if (a === "caso") return I.caso(+d.n);
      if (a === "cinta") I.cinta = I.cinta ? null : { a: { x: -2, y: D ? -2 : 0 }, b: { x: 2, y: D ? -2 : 0 } };
      if (a === "equi" && D) I.herr = I.herr === "equi" ? null : "equi";
      if (a === "limpiar") I.equis = [];
      if (a === "addc" && I.cargas.length < 8) I.cargas.push({ q: 1, x: Math.round(r() * 8 - 4), y: D ? Math.round(r() * 6 - 3) : 0 });
      if (a === "adds" && I.sensores.length < 8) I.sensores.push({ x: Math.round(r() * 8 - 4) + 0.5, y: D ? Math.round(r() * 6 - 3) + 0.5 : 0 });
      if (a === "delc" && I.cargas.length > 2) I.cargas.splice(i, 1);
      if (a === "dels" && I.sensores.length > 1) I.sensores.splice(i, 1);
      I.panel(); I.actualizar();
    });

    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cv.addEventListener("mousedown", function (e) {
      var m = pos(e), grupos = [["s", I.sensores, 10], ["c", I.cargas, 20]]; drag = null;
      if (I.cinta) grupos.unshift(["m", [I.cinta.a, I.cinta.b], 10]);
      grupos.forEach(function (g) {
        g[1].forEach(function (o, i) {
          var y = g[0] === "m" ? Lienzo.pyc(o.y) : Lienzo.py(o.y);
          if (Math.hypot(Lienzo.px(o.x) - m[0], y - m[1]) < g[2]) drag = { t: g[0], i: i };
        });
      });
      if (!drag && I.herr === "equi" && I.equis.length < 12) { I.equis.push({ x: Lienzo.mx(m[0]), y: Lienzo.my(m[1]) }); I.actualizar(); }
    });
    window.addEventListener("mousemove", function (e) {
      if (!drag) return;
      var m = pos(e), o = drag.t === "c" ? I.cargas[drag.i] : drag.t === "s" ? I.sensores[drag.i] : [I.cinta.a, I.cinta.b][drag.i];
      o.x = Math.round(Lienzo.mx(m[0]) * 4) / 4;
      o.y = I.modo === "2D" ? Math.round(Lienzo.my(m[1]) * 4) / 4 : 0;
      I.refrescar(); I.actualizar();
    });
    window.addEventListener("mouseup", function () { drag = null; });
  },

  caso: function (n) {
    var k = CASOS[n];
    this.modo = k.modo; this.uq = "nC"; this.ul = "m"; this.obj = 0;
    this.equis = []; this.cinta = null; this.herr = null;
    this.cargas = k.c.map(function (a) { return { q: a[0], x: a[1], y: a[2] }; });
    this.sensores = k.s.map(function (a) { return { x: a[0], y: a[1] }; });
    this.panel(); this.actualizar();
  },

  refrescar: function () { 
    var I = this;
    document.querySelectorAll("#panel input[data-t]").forEach(function (el) {
      var d = el.dataset; el.value = (d.t === "c" ? I.cargas : I.sensores)[d.i][d.k];
    });
  },

  panel: function () {
    var I = this, D = this.modo === "2D", h = "";
    var sel = function (id, arr, v) {
      return '<select id="' + id + '">' + arr.map(function (a, i) {
        return '<option value="' + (id === "obj" ? i : a) + '"' + ((id === "obj" ? i === v : a === v) ? " selected" : "") + ">" + a + "</option>";
      }).join("") + "</select>";
    };
    var num = function (t, i, k, v, lab) {
      return "<div><label>" + lab + '</label><input type="number" step="any"' + (v !== v ? ' class="err"' : "") + ' data-t="' + t + '" data-i="' + i + '" data-k="' + k + '" value="' + v + '"></div>';
    };
    h += '<h1>Simulador de campo eléctrico</h1><p class="sub">Ley de Coulomb, superposición y F = qE</p>';
    h += "<h2>Modo y unidades</h2><div class='fila'><div><label>Dimensión</label>" + sel("modo", ["1D", "2D"], this.modo) +
      "</div><div><label>Carga</label>" + sel("uq", Object.keys(UNIDADES.q), this.uq) +
      "</div><div><label>Longitud</label>" + sel("ul", Object.keys(UNIDADES.l), this.ul) + "</div></div>";
    h += "<h2>Casos de prueba</h2><div class='fila'>" + ["Caso 1: 1D", "Caso 2: 2D", "Caso 3: campo"].map(function (t, n) {
      return '<button data-a="caso" data-n="' + n + '">' + t + "</button>";
    }).join("") + "</div>";
    h += "<h2>Cargas</h2>";
    this.cargas.forEach(function (c, i) {
      h += '<div class="item"><b style="color:' + (c.q < 0 ? "#60a5fa" : "#f87171") + '">q' + (i + 1) + '</b><div class="fila">' +
        num("c", i, "q", c.q, "q (" + I.uq + ")") + num("c", i, "x", c.x, "x (" + I.ul + ")") +
        (D ? num("c", i, "y", c.y, "y (" + I.ul + ")") : "") + '<button class="x" data-a="delc" data-i="' + i + '">✕</button></div></div>';
    });
    h += '<button class="full" data-a="addc">Agregar carga</button>';
    h += "<h2>Puntos para calcular el campo</h2>";
    this.sensores.forEach(function (s, i) {
      h += '<div class="item"><b style="color:#fbbf24">P' + (i + 1) + '</b><div class="fila">' +
        num("s", i, "x", s.x, "x (" + I.ul + ")") + (D ? num("s", i, "y", s.y, "y (" + I.ul + ")") : "") +
        '<button class="x" data-a="dels" data-i="' + i + '">✕</button></div></div>';
    });
    h += '<button class="full" data-a="adds">Agregar punto</button>';
    h += "<h2>Fuerza neta sobre</h2>" + sel("obj", this.cargas.map(function (c, i) { return "q" + (i + 1); }), this.obj);
    h += "<h2>Visualización</h2>";
    [["vec", "Vectores de campo (dirección)"], ["lin", "Líneas de campo (solo 2D)"], ["mapa", "Mapa de intensidad |E| (solo 2D)"], ["volt", "Mapa de potencial V (solo 2D)"],
     ["fza", "Fuerzas sobre la carga elegida"], ["grid", "Cuadrícula"]].forEach(function (o) {
      h += '<label class="chk"><input type="checkbox" data-o="' + o[0] + '"' + (I.opc[o[0]] ? " checked" : "") + "> " + o[1] + "</label>";
    });
    h += "<h2>Herramientas</h2><div class='fila'><button data-a='cinta' class='" + (this.cinta ? "on" : "") + "'>Cinta métrica</button><button data-a='equi' class='" +
      (this.herr ? "on" : "") + "'" + (D ? "" : " disabled") + ">Equipotencial</button><button data-a='limpiar'>Borrar líneas</button></div>" +
      '<p class="ayuda">' + (!D ? "Las equipotenciales y el mapa de potencial funcionan solo en 2D." : this.herr ? "Haz clic en el lienzo para trazar la línea de igual potencial que pasa por ese punto." :
      "Cinta: arrastra sus extremos para medir. Equipotencial: actívala y haz clic en el lienzo.") + "</p>";
    h += '<h2>Resultados</h2><label class="chk"><input type="checkbox" data-o="proc"' + (I.opc.proc ? " checked" : "") + '> Mostrar procedimiento paso a paso</label><div id="res"></div>';
    document.getElementById("panel").innerHTML = h;
  },

  actualizar: function () {
    var ll = UNIDADES.l[this.ul], lq = UNIDADES.q[this.uq], D = this.modo === "2D", n = this.cargas.length, err = [], i, j, h;
    var bad = this.cargas.some(function (c) { return isNaN(c.q) || isNaN(c.x) || isNaN(c.y); }) ||
      this.sensores.some(function (s) { return isNaN(s.x) || isNaN(s.y); });
    if (bad) err.push("Hay campos vacíos o no numéricos (marcados en rojo). Escribe un número en cada uno.");
    else for (i = 0; i < n; i++) for (j = i + 1; j < n; j++)
      if (this.cargas[i].x === this.cargas[j].x && this.cargas[i].y === this.cargas[j].y)
        err.push("q" + (i + 1) + " y q" + (j + 1) + " están en la misma posición. Mueve una de las dos.");
    if (this.obj >= n) this.obj = 0;

    var si = err.length ? [] : this.cargas.map(function (c) { return { q: c.q * lq, x: c.x * ll, y: c.y * ll }; });
    var S = { modo: this.modo, ll: ll, ul: this.ul, uq: this.uq, opc: this.opc, cs: err.length ? [] : this.cargas, si: si, ss: [], o: this.obj, F: null, equis: err.length ? [] : this.equis, cinta: this.cinta };

    if (err.length) h = Resultados.errores(err);
    else {
      var f = Fisica.fuerzaNeta(this.obj, si), lista = [];
      S.F = f;
      this.sensores.forEach(function (s) {
        var p = { x: s.x * ll, y: s.y * ll }, en = -1;
        si.forEach(function (c, m) { if (Math.hypot(c.x - p.x, c.y - p.y) < 1e-9) en = m; });
        var E = en >= 0 ? null : Fisica.campo(p, si);
        S.ss.push({ x: s.x, y: s.y, E: E });
        lista.push({ s: s, E: E, en: en });
      });
      var ctx = { D: D, ul: this.ul, uq: this.uq, ll: ll, obj: this.obj, cargas: this.cargas, si: si, proc: this.opc.proc };
      h = Resultados.fuerzas(ctx, f) + Resultados.campos(ctx, lista);
      if (this.cinta || this.equis.length) h += Resultados.medicion(ctx, this.cinta, this.equis);
    }
    document.getElementById("res").innerHTML = h;
    document.getElementById("titulo").innerHTML = "<b>Campo eléctrico y fuerzas en " + (D ? "el plano xy" : "el eje x");
    Lienzo.dibujar(S);
  }
};

window.addEventListener("load", function () { Interfaz.iniciar(); });
