const API = "http://localhost:8080/api/vehiculos";

const respuesta = document.getElementById("respuesta");
const tabla = document.getElementById("tabla");

function obtenerVehiculoDelFormulario() {
  const precio = document.getElementById("precioPorDia").value;
  const unidades = document.getElementById("unidades").value;
  const descripcion = document.getElementById("descripcion").value.trim();

  return {
    modelo: document.getElementById("modelo").value.trim(),
    categoria: document.getElementById("categoria").value.trim(),
    descripcion: descripcion === "" ? null : descripcion,
    precioPorDia: precio === "" ? null : parseFloat(precio),
    unidadesDisponibles: unidades === "" ? null : parseInt(unidades, 10),
  };
}

function obtenerId() {
  const id = document.getElementById("id").value.trim();
  return id === "" ? null : id;
}

function llenarFormulario(v) {
  document.getElementById("id").value = v.id ?? "";
  document.getElementById("modelo").value = v.modelo ?? "";
  document.getElementById("categoria").value = v.categoria ?? "";
  document.getElementById("descripcion").value = v.descripcion ?? "";
  document.getElementById("precioPorDia").value = v.precioPorDia ?? "";
  document.getElementById("unidades").value = v.unidadesDisponibles ?? "";
}

function limpiarFormulario() {
  document.getElementById("formVehiculo").reset();
}

async function peticion(url, opciones = {}) {
  const res = await fetch(url, opciones);
  const texto = await res.text();
  let cuerpo;
  try {
    cuerpo = texto ? JSON.parse(texto) : null;
  } catch {
    cuerpo = texto;
  }
  return { ok: res.ok, status: res.status, cuerpo };
}

function mostrarRespuesta(status, cuerpo, ok) {
  const clase = ok ? "respuesta-ok" : "respuesta-error";
  const detalle =
    cuerpo === null ? "(no hay datos)" : JSON.stringify(cuerpo, null, 2);
  respuesta.innerHTML = `
    <div class="${clase}">
      <strong>HTTP ${status}</strong>
      <pre>${detalle}</pre>
    </div>`;
}

function mostrarErrorConexion() {
  respuesta.innerHTML = `
    <div class="mensaje-error">
      No se pudo conectar con la API REST?
    </div>`;
}

function mostrarTabla(datos) {
  if (!datos || datos.length === 0) {
    tabla.innerHTML = `<p class="info">No hay registros.</p>`;
    return;
  }

  const columnas = Object.keys(datos[0]);
  const encabezado = columnas.map((col) => `<th>${col}</th>`).join("");
  const filas = datos
    .map((item) => {
      const celdas = columnas
        .map((col) => `<td>${item[col] ?? ""}</td>`)
        .join("");
      return `<tr>${celdas}</tr>`;
    })
    .join("");

  tabla.innerHTML = `
    <p class="info" style="margin-bottom: 0.5rem;">${datos.length} registro(s)</p>
    <table class="tabla">
      <thead><tr>${encabezado}</tr></thead>
      <tbody>${filas}</tbody>
    </table>`;
}

async function crear() {
  try {
    const { ok, status, cuerpo } = await peticion(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obtenerVehiculoDelFormulario()),
    });
    mostrarRespuesta(status, cuerpo, ok);
  } catch {
    mostrarErrorConexion();
  }
}

async function buscarPorId() {
  const id = obtenerId();
  if (!id) {
    mostrarRespuesta(0, "Ingresa un ID para buscar.", false);
    return;
  }
  try {
    const { ok, status, cuerpo } = await peticion(`${API}/${id}`);
    mostrarRespuesta(status, cuerpo, ok);
    if (ok && cuerpo) llenarFormulario(cuerpo);
  } catch {
    mostrarErrorConexion();
  }
}

async function listarTodos() {
  try {
    const { ok, status, cuerpo } = await peticion(API);
    mostrarRespuesta(
      status,
      `${Array.isArray(cuerpo) ? cuerpo.length : 0} vehiculo(s) recibidos.`,
      ok,
    );
    if (ok) mostrarTabla(cuerpo);
  } catch {
    mostrarErrorConexion();
  }
}

async function actualizar() {
  const id = obtenerId();
  if (!id) {
    mostrarRespuesta(0, "Ingresa el ID del vehiculo a actualizar.", false);
    return;
  }
  try {
    const { ok, status, cuerpo } = await peticion(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(obtenerVehiculoDelFormulario()),
    });
    mostrarRespuesta(status, cuerpo, ok);
  } catch {
    mostrarErrorConexion();
  }
}

async function eliminar() {
  const id = obtenerId();
  if (!id) {
    mostrarRespuesta(0, "Ingresa el ID del vehiculo a eliminar.", false);
    return;
  }
  try {
    const { ok, status, cuerpo } = await peticion(`${API}/${id}`, {
      method: "DELETE",
    });
    mostrarRespuesta(status, ok ? `Vehiculo ${id} eliminado.` : cuerpo, ok);
  } catch {
    mostrarErrorConexion();
  }
}
