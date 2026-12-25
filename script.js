// ===== Principios de marxismo — script.js =====
// Menú Temas, buscador, modo oscuro, tamaño de letra,
// barra de progreso de lectura y botón para volver arriba.
(function(){
  "use strict";
  var raiz = document.documentElement;

  // Año automático en el pie de página
  var anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();

  // --- Menú desplegable "Temas" ---
  var btnTemas = document.getElementById("btn-temas");
  var lista = document.getElementById("lista-apuntes");
  function cerrarMenu(){
    if (!lista) return;
    lista.classList.remove("abierto");
    btnTemas.setAttribute("aria-expanded","false");
  }
  if (btnTemas && lista){
    btnTemas.addEventListener("click", function(e){
      e.stopPropagation();
      var abierto = lista.classList.toggle("abierto");
      btnTemas.setAttribute("aria-expanded", abierto ? "true" : "false");
    });
    lista.addEventListener("click", function(e){
      if (e.target.closest("a")) cerrarMenu();
    });
    document.addEventListener("click", function(e){
      if (!e.target.closest(".menu-wrap")) cerrarMenu();
    });
    document.addEventListener("keydown", function(e){
      if (e.key === "Escape") cerrarMenu();
    });
  }

  // --- Modo oscuro / claro ---
  var btnTema = document.getElementById("btn-tema");
  function esOscuro(){
    var t = raiz.getAttribute("data-theme");
    if (t) return t === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function pintarBotonTema(){
    if (btnTema) btnTema.textContent = esOscuro() ? "☀ Claro" : "☾ Oscuro";
  }
  pintarBotonTema();
  if (btnTema) btnTema.addEventListener("click", function(){
    raiz.setAttribute("data-theme", esOscuro() ? "light" : "dark");
    pintarBotonTema();
  });

  // --- Tamaño de la letra (A- / A+) ---
  var tam = 1.16;
  function aplicarTam(){
    tam = Math.min(1.6, Math.max(0.95, tam));
    raiz.style.setProperty("--fs", tam.toFixed(2) + "rem");
  }
  var btnMas = document.getElementById("btn-mas");
  var btnMenos = document.getElementById("btn-menos");
  if (btnMas) btnMas.addEventListener("click", function(){ tam += 0.08; aplicarTam(); });
  if (btnMenos) btnMenos.addEventListener("click", function(){ tam -= 0.08; aplicarTam(); });

  // --- Barra de progreso y botón "volver arriba" ---
  var progreso = document.getElementById("progreso");
  var btnArriba = document.getElementById("btn-arriba");
  function alDesplazar(){
    var alto = document.documentElement.scrollHeight - window.innerHeight;
    var pct = alto > 0 ? (window.scrollY / alto) * 100 : 0;
    if (progreso) progreso.style.width = pct + "%";
    if (btnArriba) btnArriba.classList.toggle("visible", window.scrollY > 600);
  }
  window.addEventListener("scroll", alDesplazar, {passive:true});
  alDesplazar();
  if (btnArriba) btnArriba.addEventListener("click", function(){
    window.scrollTo({top:0, behavior:"smooth"});
  });

  // --- Resaltar en el índice el tema que se está leyendo ---
  var enlacesIndice = document.querySelectorAll(".indice a");
  if ("IntersectionObserver" in window && enlacesIndice.length){
    var obs = new IntersectionObserver(function(entradas){
      entradas.forEach(function(en){
        if (!en.isIntersecting) return;
        enlacesIndice.forEach(function(a){
          a.classList.toggle("activo", a.getAttribute("href") === "#" + en.target.id);
        });
      });
    }, {rootMargin:"-30% 0px -60% 0px"});
    document.querySelectorAll(".escrito").forEach(function(s){ obs.observe(s); });
  }

  // --- Buscador: resalta la palabra en los apuntes ---
  var form = document.getElementById("form-buscar");
  var input = document.getElementById("buscar");
  var resultado = document.getElementById("resultado-busqueda");
  function quitarMarcas(){
    document.querySelectorAll("main mark").forEach(function(m){
      m.replaceWith(document.createTextNode(m.textContent));
    });
    document.querySelectorAll(".escrito").forEach(function(s){ s.normalize(); });
  }
  function buscar(){
    quitarMarcas();
    var q = input.value.trim();
    if (q.length < 2){ resultado.textContent = ""; return; }
    var total = 0, primera = null;
    var qMin = q.toLowerCase();
    document.querySelectorAll(".escrito h2, .escrito h3, .escrito p, .escrito blockquote, .escrito .idea")
    .forEach(function(el){
      var nodos = [];
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) nodos.push(walker.currentNode);
      nodos.forEach(function(nodo){
        var texto = nodo.nodeValue, min = texto.toLowerCase(), pos = 0, frag = null;
        while (true){
          var i = min.indexOf(qMin, pos);
          if (i === -1) break;
          if (!frag) frag = document.createDocumentFragment();
          frag.appendChild(document.createTextNode(texto.slice(pos, i)));
          var marca = document.createElement("mark");
          marca.textContent = texto.slice(i, i + q.length);
          frag.appendChild(marca);
          if (!primera) primera = marca;
          total++; pos = i + q.length;
        }
        if (frag){
          frag.appendChild(document.createTextNode(texto.slice(pos)));
          nodo.parentNode.replaceChild(frag, nodo);
        }
      });
    });
    resultado.textContent = total ? total + (total === 1 ? " vez" : " veces") : "Sin resultados";
    if (primera) primera.scrollIntoView({behavior:"smooth", block:"center"});
  }
  if (form && input){
    form.addEventListener("submit", function(e){ e.preventDefault(); buscar(); });
    input.addEventListener("search", function(){
      if (!input.value){ quitarMarcas(); resultado.textContent = ""; }
    });
  }

  // --- Pestañas con el código separado (solo en esta página) ---
  var vista = document.getElementById("vista-codigo");
  if (!vista) return;
  var estiloEl = document.getElementById("estilo-principal");
  var scriptEl = document.getElementById("script-principal");
  function codigoIndex(){
    var cuerpo = document.body.cloneNode(true);
    cuerpo.querySelectorAll("[data-no-export], script, mark").forEach(function(el){
      if (el.tagName === "MARK") el.replaceWith(document.createTextNode(el.textContent));
      else el.remove();
    });
    var html = cuerpo.innerHTML.replace("portada.webp", "portada.webp");
    return "<!DOCTYPE html>\n<html lang=\"es\">\n<head>\n" +
      "<meta charset=\"UTF-8\">\n" +
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n" +
      "<meta name=\"description\" content=\"Principios de marxismo: apuntes de Pedro Rivera.\">\n" +
      "<title>Principios de marxismo — Pedro Rivera</title>\n" +
      "<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n" +
      "<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n" +
      "<link href=\"https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,800;1,6..72,400;1,6..72,600&family=Archivo:wght@400;500;600;700;800&display=swap\" rel=\"stylesheet\">\n" +
      "<link rel=\"stylesheet\" href=\"estilo.css\">\n</head>\n" +
      "<body id=\"top\">" + html +
      "<script src=\"script.js\" defer><" + "/script>\n</body>\n</html>\n";
  }
  var archivos = {
    "index.html": codigoIndex,
    "estilo.css": function(){ return estiloEl ? estiloEl.textContent.trim() + "\n" : ""; },
    "script.js": function(){ return scriptEl ? scriptEl.textContent.trim() + "\n" : ""; }
  };
  var actual = "index.html";
  var aviso = document.getElementById("aviso-codigo");
  function mostrar(nombre){
    actual = nombre;
    vista.textContent = archivos[nombre]();
    document.querySelectorAll(".pestana").forEach(function(p){
      p.setAttribute("aria-selected", p.dataset.archivo === nombre ? "true" : "false");
    });
    aviso.textContent = "";
  }
  document.querySelectorAll(".pestana").forEach(function(p){
    p.addEventListener("click", function(){ mostrar(p.dataset.archivo); });
  });
  document.getElementById("btn-copiar").addEventListener("click", function(){
    var texto = archivos[actual]();
    function listo(){ aviso.textContent = "¡Copiado!"; }
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(texto).then(listo, function(){ aviso.textContent = "No se pudo copiar"; });
    } else {
      var ta = document.createElement("textarea");
      ta.value = texto; document.body.appendChild(ta);
      ta.select(); document.execCommand("copy"); ta.remove(); listo();
    }
  });
  document.getElementById("btn-descargar").addEventListener("click", function(){
    var blob = new Blob([archivos[actual]()], {type:"text/plain;charset=utf-8"});
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = actual;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
    aviso.textContent = "Descargando " + actual;
  });
  mostrar("index.html");
})();
