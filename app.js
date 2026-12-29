// La página funciona sin este archivo: los botones descargan la última versión.
// Aquí se ponen la versión, el tamaño, las huellas y el comprobador.
(() => {
  const REPO = "wifituga/tachuy-downloads";
  const CACHE = "tachuy-publicaciones";
  const $ = (s) => document.querySelector(s);
  const todos = (s) => document.querySelectorAll(s);

  // --- Registro de la portada ---
  const explica = $("#explica");
  const elegir = (campo) => {
    for (const b of todos(".campo")) {
      const activo = b.dataset.campo === campo;
      b.setAttribute("aria-pressed", String(activo));
      if (activo && explica.textContent !== b.dataset.nota) explica.textContent = b.dataset.nota;
    }
    for (const g of todos("#hexa span")) g.classList.toggle("activo", g.dataset.campo === campo);
  };
  for (const zona of [$("#hexa"), $("#campos")])
    zona.addEventListener("click", (e) => {
      const destino = e.target.closest("[data-campo]");
      if (destino) elegir(destino.dataset.campo);
    });

  // --- Publicaciones ---
  const sha = (asset) =>
    asset?.digest?.startsWith("sha256:") ? asset.digest.slice(7).toLowerCase() : "";
  const leer = async () => {
    try {
      const g = JSON.parse(sessionStorage.getItem(CACHE));
      if (Date.now() - g.hora < 600000) return g.lista;
    } catch {}
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=60`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!r.ok) throw new Error(`GitHub respondió ${r.status}`);
    const lista = (await r.json())
      .filter((x) => !x.draft && !x.prerelease)
      .map((x) => ({
        version: String(x.tag_name).replace(/^v/, ""),
        fecha: x.published_at,
        assets: x.assets.map(({ name, size, digest }) => ({ name, size, digest })),
      }));
    try {
      sessionStorage.setItem(CACHE, JSON.stringify({ hora: Date.now(), lista }));
    } catch {}
    return lista;
  };
  const publicaciones = leer()
    .catch(() => [])
    .then((lista) => {
      const [actual] = lista;
      if (!actual) return lista;
      for (const el of todos("[data-version]")) el.textContent = actual.version;
      const dia = new Date(actual.fecha);
      if (!Number.isNaN(dia.getTime()))
        $("#fecha").textContent = `Publicada el ${new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" }).format(dia)}`;
      for (const asset of actual.assets) {
        const peso = $(`[data-peso="${CSS.escape(asset.name)}"]`);
        const caja = $(`[data-huella="${CSS.escape(asset.name)}"]`);
        if (peso) peso.textContent = `Windows de 64 bits, ${Math.round(asset.size / 1048576)} MB`;
        if (caja && sha(asset)) {
          caja.querySelector("code").textContent = sha(asset);
          caja.hidden = false;
        }
      }
      return lista;
    });

  for (const boton of todos(".copiar"))
    boton.addEventListener("click", async () => {
      const codigo = boton.parentElement.querySelector("code");
      try {
        await navigator.clipboard.writeText(codigo.textContent);
        boton.textContent = "Copiada";
      } catch {
        getSelection().selectAllChildren(codigo);
        boton.textContent = "Usa Ctrl + C";
      }
      setTimeout(() => (boton.textContent = "Copiar"), 2000);
    });

  // --- Comprobador ---
  const zona = $("#zona");
  const entrada = $("#archivo");
  const resultado = $("#resultado");
  const decir = (clase, titulo, detalle) => {
    const b = document.createElement("b");
    b.textContent = titulo;
    resultado.className = clase;
    resultado.replaceChildren(b, detalle ? ` ${detalle}` : "");
  };
  const comprobar = async (archivo) => {
    if (!archivo) return;
    if (!/\.exe$/i.test(archivo.name) || archivo.size > 6e8)
      return decir("ojo", "Ese archivo no parece Tachuy", "Elige el EXE que descargaste.");
    decir("", "Calculando la huella…");
    try {
      const suma = await crypto.subtle.digest("SHA-256", await archivo.arrayBuffer());
      const huella = [...new Uint8Array(suma)].map((b) => b.toString(16).padStart(2, "0")).join("");
      const lista = await publicaciones;
      if (!lista.length)
        return decir("ojo", "No se pudo consultar GitHub para comparar", `La huella de tu archivo es ${huella}. Compárala con la de la publicación.`);
      for (const { version, assets } of lista) {
        const original = assets.find((a) => sha(a) === huella);
        if (!original) continue;
        if (version === lista[0].version)
          return decir("bien", `Es el ${original.name} original, versión ${version}`, "La huella SHA-256 coincide con la publicada.");
        return decir("ojo", `Es el ${original.name} original de la versión ${version}`, `La más reciente es la ${lista[0].version}.`);
      }
      decir("mal", "No coincide con ninguna versión publicada", `No lo ejecutes. Bórralo y descárgalo otra vez desde esta página. Su huella es ${huella}.`);
    } catch {
      decir("ojo", "No se pudo leer el archivo", "Vuelve a elegirlo o usa PowerShell.");
    }
  };
  entrada.addEventListener("change", () => {
    comprobar(entrada.files[0]);
    entrada.value = "";
  });
  for (const tipo of ["dragenter", "dragover"])
    zona.addEventListener(tipo, (e) => {
      e.preventDefault();
      zona.classList.add("encima");
    });
  for (const tipo of ["dragleave", "drop"])
    zona.addEventListener(tipo, () => zona.classList.remove("encima"));
  zona.addEventListener("drop", (e) => {
    e.preventDefault();
    comprobar(e.dataTransfer.files[0]);
  });
})();
