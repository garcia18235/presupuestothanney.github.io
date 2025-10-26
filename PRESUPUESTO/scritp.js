let presupuesto = 0;
let gastos = [];
let gastoEditando = null;

// Cargar datos guardados en localStorage al iniciar
document.addEventListener("DOMContentLoaded", () => {
  const fecha = new Date().toISOString().split("T")[0];
  document.getElementById("fechaGasto").value = fecha;

  // Cargar configuración guardada
  const datosGuardados = JSON.parse(localStorage.getItem("presupuestoApp"));
  if (datosGuardados) {
    presupuesto = datosGuardados.presupuesto || 0;
    gastos = datosGuardados.gastos || [];
    document.getElementById("mes").value = datosGuardados.mes || "";
    document.getElementById("presupuesto").value = presupuesto;
    actualizarResumen();
    actualizarLista();
  }
});

// Mostrar mensaje dinámico
function mostrarMensaje(texto, tipo = "ok") {
  const mensaje = document.getElementById("mensaje");
  mensaje.textContent = texto;
  mensaje.className = `mensaje ${tipo}`;
  mensaje.style.display = "block";
  setTimeout(() => (mensaje.style.display = "none"), 2500);
}

// Guardar mes y presupuesto (campos permanecen llenos para edición)
function guardarConfiguracion() {
  const mes = document.getElementById("mes").value.trim();
  const inputPresupuesto = document.getElementById("presupuesto").value;
  presupuesto = Number(inputPresupuesto) || 0;

  if (!mes || presupuesto <= 0) {
    mostrarMensaje("Ingrese un mes y un presupuesto válido ⚠️", "error");
    return;
  }

  // Guardar en localStorage
  guardarLocalStorage(mes, presupuesto, gastos);

  // Mostrar mensaje
  mostrarMensaje(`Configuración de ${mes} guardada correctamente ✅`, "ok");

  // Actualizar resumen
  actualizarResumen();

  // ¡No limpiamos los campos para que puedan editarse!
}

// Agregar o editar gasto
function agregarGasto() {
  const nombre = document.getElementById("nombreGasto").value.trim();
  const monto = Number(document.getElementById("montoGasto").value);
  const fecha = document.getElementById("fechaGasto").value;

  if (!nombre || !monto || monto <= 0) {
    mostrarMensaje("Complete los campos correctamente ⚠️", "error");
    return;
  }

  // Calcular total de gastos excluyendo el gasto que estamos editando
  let totalGastos;
  if (gastoEditando !== null) {
    totalGastos = gastos.reduce((acc, g, idx) => acc + (idx === gastoEditando ? 0 : g.monto), 0);
  } else {
    totalGastos = gastos.reduce((acc, g) => acc + g.monto, 0);
  }

  const disponible = presupuesto - totalGastos;

  // Mostrar mensaje solo si el gasto supera lo disponible
  if (monto > disponible) {
    mostrarMensaje("Dinero insuficiente 💸", "error");
    document.getElementById("disponibleCard").classList.add("rojo");
    return;
  }

  document.getElementById("disponibleCard").classList.remove("rojo");

  if (gastoEditando !== null) {
    gastos[gastoEditando] = { nombre, monto, fecha };
    gastoEditando = null;
    mostrarMensaje("Gasto editado correctamente ✏️", "ok");
  } else {
    gastos.push({ nombre, monto, fecha });
    mostrarMensaje("Gasto agregado correctamente 💰", "ok");
  }

  guardarLocalStorage(document.getElementById("mes").value, presupuesto, gastos);
  actualizarLista();
  actualizarResumen();
  limpiarCamposGasto();
}

// Eliminar gasto
function eliminarGasto(index) {
  gastos.splice(index, 1);
  actualizarLista();
  actualizarResumen();
  guardarLocalStorage(document.getElementById("mes").value, presupuesto, gastos);
  mostrarMensaje("Gasto eliminado 🗑️", "ok");
}

// Editar gasto
function editarGasto(index) {
  const gasto = gastos[index];
  document.getElementById("nombreGasto").value = gasto.nombre;
  document.getElementById("montoGasto").value = gasto.monto;
  document.getElementById("fechaGasto").value = gasto.fecha;
  gastoEditando = index;
  mostrarMensaje("Editando gasto seleccionado ✏️", "ok");
}

// Actualizar lista de gastos en pantalla
function actualizarLista() {
  const lista = document.getElementById("listaGastos");
  lista.innerHTML = "";

  gastos.forEach((gasto, index) => {
    const item = document.createElement("div");
    item.classList.add("gasto-item");
    item.innerHTML = `
      <span>${gasto.nombre} - $${gasto.monto} (${gasto.fecha})</span>
      <div class="botones-gasto">
        <button class="btn-editar" onclick="editarGasto(${index})">✏️</button>
        <button class="btn-eliminar" onclick="eliminarGasto(${index})">🗑️</button>
      </div>
    `;
    lista.appendChild(item);
  });
}

// Actualizar resumen de presupuesto, gastos y disponible
function actualizarResumen() {
  const totalGastos = gastos.reduce((acc, g) => acc + g.monto, 0);
  const disponible = presupuesto - totalGastos;

  document.getElementById("totalPresupuesto").textContent = presupuesto;
  document.getElementById("totalGastos").textContent = totalGastos;
  document.getElementById("totalDisponible").textContent = disponible;

  const disponibleCard = document.getElementById("disponibleCard");
  if (disponible <= 0) {
    disponibleCard.classList.add("rojo"); // solo marca en rojo
  } else {
    disponibleCard.classList.remove("rojo");
  }
}

// Limpiar campos de gasto
function limpiarCamposGasto() {
  document.getElementById("nombreGasto").value = "";
  document.getElementById("montoGasto").value = "";
  document.getElementById("fechaGasto").value = new Date().toISOString().split("T")[0];
}

// Guardar todo en localStorage
function guardarLocalStorage(mes, presupuesto, gastos) {
  localStorage.setItem(
    "presupuestoApp",
    JSON.stringify({ mes, presupuesto, gastos })
  );
}
