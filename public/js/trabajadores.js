const API_URL = "/api/personas";

const formulario = document.getElementById("form-trabajador");
const tabla = document.getElementById("tabla-trabajadores");

const inputBuscar = document.getElementById("buscar-trabajador");
const filtroContrato = document.getElementById("filtro-contrato");

const botonSubmit = document.getElementById("btn-submit");
const botonCancelar = document.getElementById("btn-cancelar");

// Elementos de las notificaciones
const contenedorNotificaciones = document.getElementById("notificaciones");

// Elementos del modal
const modal = document.getElementById("modal-confirmacion");
const modalTitulo = document.getElementById("modal-titulo");
const modalMensaje = document.getElementById("modal-mensaje");
const modalIcono = document.getElementById("modal-icono");

const botonModalCancelar = document.getElementById("modal-cancelar");
const botonModalConfirmar = document.getElementById("modal-confirmar");

let trabajadores = [];
let trabajadorEditando = null;
let resolverModal = null;

//Modal de notificacion
const mostrarNotificacion = (mensaje, tipo = "success") => {
  const notificacion = document.createElement("div");

  notificacion.className = `notificacion ${tipo}`;

  const icono = tipo === "success" ? "✓" : "✕";

  const titulo = tipo === "success" ? "Operación exitosa" : "Ocurrió un error";

  notificacion.innerHTML = `
        <div class="notificacion-icono">${icono}</div>

        <div class="notificacion-contenido">
            <strong>${titulo}</strong>
            <p></p>
        </div>

        <button class="notificacion-cerrar" type="button">
            &times;
        </button>
    `;

  notificacion.querySelector("p").textContent = mensaje;

  contenedorNotificaciones.appendChild(notificacion);

  requestAnimationFrame(() => {
    notificacion.classList.add("mostrar");
  });

  let cerrada = false;

  const cerrar = () => {
    if (cerrada) return;

    cerrada = true;

    notificacion.classList.remove("mostrar");

    setTimeout(() => {
      notificacion.remove();
    }, 300);
  };

  notificacion
    .querySelector(".notificacion-cerrar")
    .addEventListener("click", cerrar);

  setTimeout(cerrar, 3500);
};

//modal de confirmacion
const mostrarConfirmacion = (opciones) => {
  return new Promise((resolve) => {
    resolverModal = resolve;

    modalTitulo.textContent = opciones.titulo;
    modalMensaje.textContent = opciones.mensaje;

    botonModalConfirmar.textContent = opciones.textoConfirmar || "Confirmar";

    modalIcono.classList.toggle("peligro", opciones.peligro || false);

    botonModalConfirmar.classList.toggle("peligro", opciones.peligro || false);

    modal.classList.add("activo");

    botonModalConfirmar.focus();
  });
};

// Cerrar modal
const cerrarModal = (confirmado) => {
  modal.classList.remove("activo");

  if (resolverModal) {
    resolverModal(confirmado);

    resolverModal = null;
  }
};

// Botón cancelar
botonModalCancelar.addEventListener("click", () => {
  cerrarModal(false);
});

// Botón confirmar
botonModalConfirmar.addEventListener("click", () => {
  cerrarModal(true);
});

// Cerrar al hacer clic fuera
modal.addEventListener("click", (evento) => {
  if (evento.target === modal) {
    cerrarModal(false);
  }
});

// Cerrar con Escape
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && modal.classList.contains("activo")) {
    cerrarModal(false);
  }
});

// UTILIDADES

// Obtener mensaje del servidor
const obtenerMensaje = (datos) => {
  return datos.mensaje || datos.message || datos.error || "Ocurrió un error";
};

// Escapar texto HTML
const escaparHTML = (texto) => {
  return String(texto ?? "").replace(
    /[&<>"']/g,
    (caracter) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[caracter],
  );
};

// Formatear fecha
const formatearFecha = (fecha) => {
  if (!fecha) return "";

  const fechaISO = String(fecha).slice(0, 10);

  const partes = fechaISO.split("-");

  if (partes.length !== 3) return fechaISO;

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
};

//lista de trabajadores

const listarTrabajadores = async () => {
  try {
    const respuesta = await fetch(API_URL);

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(obtenerMensaje(datos));
    }

    if (!Array.isArray(datos)) {
      throw new Error("La respuesta del servidor no es válida");
    }

    trabajadores = datos;

    mostrarTrabajadores();

    actualizarEstadisticas();
  } catch (error) {
    mostrarNotificacion(
      "Error al cargar trabajadores: " + error.message,
      "error",
    );
  }
};

//muestra de trabajadores

const mostrarTrabajadores = () => {
  const busqueda = inputBuscar.value.toLowerCase().trim();

  const contrato = filtroContrato.value;

  const filtrados = trabajadores.filter((persona) => {
    const dni = String(persona.dni || "").toLowerCase();

    const nombreCompleto =
      `${persona.nombres} ${persona.apellidos}`.toLowerCase();

    const coincideBusqueda =
      dni.includes(busqueda) || nombreCompleto.includes(busqueda);

    const coincideContrato =
      contrato === "" || persona.tipo_contrato === contrato;

    return coincideBusqueda && coincideContrato;
  });

  if (filtrados.length === 0) {
    tabla.innerHTML = `
            <tr>
                <td colspan="6">
                    No se encontraron trabajadores.
                </td>
            </tr>
        `;

    return;
  }

  tabla.innerHTML = filtrados
    .map(
      (persona) => `

        <tr>

            <td>${escaparHTML(persona.dni)}</td>

            <td>
                ${escaparHTML(persona.nombres)}
                ${escaparHTML(persona.apellidos)}
            </td>

            <td>${escaparHTML(persona.genero)}</td>

            <td>
                ${escaparHTML(formatearFecha(persona.fecha_nacimiento))}
            </td>

            <td>
                ${
                  persona.tipo_contrato === "DIRECTO"
                    ? '<span class="type-direct">Directo</span>'
                    : '<span class="type-third">Tercero</span>'
                }
            </td>

            <td>

                <button
                    class="action-edit"
                    data-accion="editar"
                    data-id="${persona.id}">
                    Editar
                </button>

                <button
                    class="action-delete"
                    data-accion="eliminar"
                    data-id="${persona.id}">
                    Eliminar
                </button>

            </td>

        </tr>

    `,
    )
    .join("");
};

//actualizar estadisticas

const actualizarEstadisticas = () => {
  const directos = trabajadores.filter(
    (persona) => persona.tipo_contrato === "DIRECTO",
  ).length;

  const terceros = trabajadores.filter(
    (persona) => persona.tipo_contrato === "TERCERO",
  ).length;

  document.getElementById("total-trabajadores").textContent =
    trabajadores.length;

  document.getElementById("total-directos").textContent = directos;

  document.getElementById("total-terceros").textContent = terceros;

  document.getElementById("cantidad-registros").textContent =
    `${trabajadores.length} registros`;
};

//registro o actualizacion de trabajadores

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const persona = {
    dni: document.getElementById("dni").value.trim(),

    nombres: document.getElementById("nombres").value.trim(),

    apellidos: document.getElementById("apellidos").value.trim(),

    genero: document.getElementById("genero").value,

    fecha_nacimiento: document.getElementById("fecha_nacimiento").value,

    tipo_contrato: document.getElementById("tipo_contrato").value,
  };

  try {
    const esEdicion = trabajadorEditando !== null;

    const url = esEdicion ? `${API_URL}/${trabajadorEditando}` : API_URL;

    const respuesta = await fetch(url, {
      method: esEdicion ? "PUT" : "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(persona),
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(obtenerMensaje(datos));
    }

    mostrarNotificacion(
      esEdicion
        ? "Trabajador actualizado correctamente"
        : "Trabajador registrado correctamente",
    );

    formulario.reset();

    await listarTrabajadores();
  } catch (error) {
    mostrarNotificacion(error.message, "error");
  }
});

//acciones del listado de la tabla

tabla.addEventListener("click", async (evento) => {
  const boton = evento.target.closest("button[data-accion]");

  if (!boton) return;

  const id = Number(boton.dataset.id);

  const accion = boton.dataset.accion;

  // EDITAR
  if (accion === "editar") {
    const confirmado = await mostrarConfirmacion({
      titulo: "¿Seguro de querer editar?",

      mensaje:
        "Se cargarán los datos del trabajador en el formulario para que puedas modificarlos.",

      textoConfirmar: "Sí, editar",
    });

    if (confirmado) {
      editarTrabajador(id);
    }
  }

  // ELIMINAR
  if (accion === "eliminar") {
    await eliminarTrabajador(id);
  }
});

//Editaru un trabajador

const editarTrabajador = (id) => {
  const persona = trabajadores.find(
    (trabajador) => Number(trabajador.id) === id,
  );

  if (!persona) return;

  trabajadorEditando = id;

  document.getElementById("dni").value = persona.dni;

  document.getElementById("nombres").value = persona.nombres;

  document.getElementById("apellidos").value = persona.apellidos;

  document.getElementById("genero").value = persona.genero;

  document.getElementById("fecha_nacimiento").value = String(
    persona.fecha_nacimiento,
  ).slice(0, 10);

  document.getElementById("tipo_contrato").value = persona.tipo_contrato;

  botonSubmit.textContent = "Guardar cambios";

  botonCancelar.hidden = false;

  formulario.scrollIntoView({
    behavior: "smooth",
  });
};

//eliminar trabajador

const eliminarTrabajador = async (id) => {
  const confirmado = await mostrarConfirmacion({
    titulo: "¿Seguro de eliminarlo?",

    mensaje:
      "Esta acción eliminará al trabajador de los registros. No podrás recuperar su información.",

    textoConfirmar: "Sí, eliminar",

    peligro: true,
  });

  if (!confirmado) return;

  try {
    const respuesta = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(obtenerMensaje(datos));
    }

    mostrarNotificacion("Trabajador eliminado correctamente");

    await listarTrabajadores();
  } catch (error) {
    mostrarNotificacion(error.message, "error");
  }
};

//cancelar al modificar

const cancelarEdicion = () => {
  trabajadorEditando = null;

  botonSubmit.textContent = "+ Registrar trabajador";

  botonCancelar.hidden = true;
};

// Botón cancelar edición
botonCancelar.addEventListener("click", () => {
  formulario.reset();
});

// Restablecer estado al limpiar
formulario.addEventListener("reset", () => {
  cancelarEdicion();
});

//filtro y busqueda

inputBuscar.addEventListener("input", mostrarTrabajadores);

filtroContrato.addEventListener("change", mostrarTrabajadores);

listarTrabajadores();
