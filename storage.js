/**
 * SecureWeb Manager - Módulo VI (Web Storage: localStorage & sessionStorage)
 * Arquitectura Modular - JavaScript Puro
 */

// Claves globales para el almacenamiento
const STORAGE_KEYS = {
    USERS: "sw_users",
    CRYPTO_HISTORY: "sw_crypto_history",
    THEME: "sw_visual_preferences"
};

document.addEventListener("DOMContentLoaded", () => {
    initSessionTracking();
    actualizarTablasStorage();
});

// ==========================================================================
/* 1. SECCIÓN LOCALSTORAGE (Persistencia Permanente) */
// ==========================================================================

/**
 * Obtiene la lista completa de usuarios desde localStorage
 */
function obtenerUsuariosStorage() {
    const usuariosRaw = localStorage.getItem(STORAGE_KEYS.USERS);
    return usuariosRaw ? JSON.parse(usuariosRaw) : [];
}

/**
 * Guarda un nuevo usuario aplicando previamente la función de Hash (Desafío Extra)
 */
function guardarUsuarioEnStorage(nuevoUsuario) {
    const listaUsuarios = obtenerUsuariosStorage();

    // Validar si el username o el DPI ya existen (Duplicidad estricta)
    const existeUsername = listaUsuarios.some(u => u.username.toLowerCase() === nuevoUsuario.username.toLowerCase());
    const existeDPI = listaUsuarios.some(u => u.dpi === nuevoUsuario.dpi);

    if (existeUsername || existeDPI) return false;

    // --- APLICACIÓN DEL DESAFÍO EXTRA (+10 PUNTOS) ---
    // Encriptamos la contraseña usando el algoritmo Hash personalizado de seguridad.js antes de persistir
    if (typeof generarHashPassword === "function") {
        nuevoUsuario.password = generarHashPassword(nuevoUsuario.password);
    }

    // Agregar fecha de registro interna para los reportes administrativos
    nuevoUsuario.fechaRegistro = new Date().toLocaleDateString('es-GT');
    nuevoUsuario.ultimoAcceso = "Nunca";

    listaUsuarios.push(nuevoUsuario);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(listaUsuarios));

    // Registrar acción y actualizar vistas
    registrarAccionSesion(`Registró al usuario: ${nuevoUsuario.username}`);
    actualizarTablasStorage();
    if (typeof actualizarDashboard === "function") actualizarDashboard();

    return true;
}

/**
 * Elimina un usuario por su Username (CRUD - Eliminar)
 */
function eliminarUsuarioStorage(username) {
    let listaUsuarios = obtenerUsuariosStorage();
    listaUsuarios = listaUsuarios.filter(u => u.username !== username);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(listaUsuarios));

    registrarAccionSesion(`Eliminó al usuario: ${username}`);
    actualizarTablasStorage();
    if (typeof actualizarDashboard === "function") actualizarDashboard();
}

/**
 * Permite modificar los datos básicos de un usuario (CRUD - Editar)
 */
function editarUsuarioStorage(username, nuevosDatos) {
    const listaUsuarios = obtenerUsuariosStorage();
    const index = listaUsuarios.findIndex(u => u.username === username);

    if (index !== -1) {
        listaUsuarios[index].fullName = nuevosDatos.fullName;
        listaUsuarios[index].email = nuevosDatos.email;
        listaUsuarios[index].phone = nuevosDatos.phone;
        listaUsuarios[index].dpi = nuevosDatos.dpi;
        listaUsuarios[index].carrera = nuevosDatos.carrera;
        
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(listaUsuarios));
        registrarAccionSesion(`Editó datos del usuario: ${username}`);
        actualizarTablasStorage();
        if (typeof actualizarDashboard === "function") actualizarDashboard();
        return true;
    }
    return false;
}

/**
 * Exporta la base de datos completa de usuarios en formato JSON (Requisito Obligatorio)
 */
function exportarUsuariosJSON() {
    const datos = localStorage.getItem(STORAGE_KEYS.USERS) || "[]";
    const blob = new Blob([datos], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement("a");
    a.href = url;
    a.download = `secureweb_users_export_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    registrarAccionSesion("Exportó la base de datos de usuarios a JSON");
}

// ==========================================================================
/* 2. SECCIÓN SESSIONSTORAGE (Datos Volátiles de la Sesión) */
// ==========================================================================

/**
 * Inicializa los contadores de tiempo y acciones de la pestaña actual
 */
function initSessionTracking() {
    // 1. Rastreo del tiempo de permanencia
    let tiempoSegundos = parseInt(sessionStorage.getItem("tiempo_permanencia")) || 0;
    const tiempoElemento = document.getElementById("sessionTime");

    setInterval(() => {
        tiempoSegundos++;
        sessionStorage.setItem("tiempo_permanencia", tiempoSegundos);
        if (tiempoElemento) {
            tiempoElemento.textContent = `${tiempoSegundos}s`;
        }
    }, 1000);

    // 2. Rastreo de páginas (clics en módulos)
    let paginasVisitadas = parseInt(sessionStorage.getItem("paginas_visitadas")) || 1;
    const paginasElemento = document.getElementById("sessionPages");
    if (paginasElemento) paginasElemento.textContent = paginasVisitadas;

    // Escuchar cambios de pestañas virtuales (módulos) para incrementar vistas
    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            paginasVisitadas++;
            sessionStorage.setItem("paginas_visitadas", paginasVisitadas);
            if (paginasElemento) paginasElemento.textContent = paginasVisitadas;
            if (typeof actualizarDashboard === "function") actualizarDashboard();
        });
    });

    // Registrar log de inicio
    registrarAccionSesion("Aplicación SecureWeb inicializada");
    
    // Configurar el botón de exportación JSON
    const btnExport = document.getElementById("btnExportJSON");
    if (btnExport) {
        btnExport.addEventListener("click", exportarUsuariosJSON);
    }

    // Buscador interactivo en tiempo real (CRUD - Buscar)
    const inputBuscar = document.getElementById("searchStorageInput");
    if (inputBuscar) {
        inputBuscar.addEventListener("input", (e) => {
            actualizarTablasStorage(e.target.value.trim());
        });
    }
}

/**
 * Agrega un log de actividad al contenedor visual y al sessionStorage
 */
function registrarAccionSesion(accion) {
    const logsRaw = sessionStorage.getItem("acciones_realizadas");
    const logs = logsRaw ? JSON.parse(logsRaw) : [];
    
    const timestamp = new Date().toLocaleTimeString();
    const nuevoLog = `[${timestamp}] ${accion}`;
    
    logs.unshift(nuevoLog); // Añade al inicio
    sessionStorage.setItem("acciones_realizadas", JSON.stringify(logs));

    // Renderizar en la caja del DOM
    const contenedorLogs = document.getElementById("sessionLogs");
    if (contenedorLogs) {
        contenedorLogs.innerHTML = logs.map(log => `<div>${log}</div>`).join("");
    }
    
    if (typeof actualizarDashboard === "function") actualizarDashboard();
}

// ==========================================================================
/* 3. VINCULACIÓN DINÁMICA CON EL DOM */
// ==========================================================================

/**
 * Renderiza de forma automática la tabla HTML del visor de Storage (CRUD - Buscar/Ver)
 */
function actualizarTablasStorage(filtro = "") {
    const tbody = document.querySelector("#localStorageTable tbody");
    if (!tbody) return;

    const usuarios = obtenerUsuariosStorage();
    tbody.innerHTML = "";

    // Filtrar usuarios si hay texto en el buscador (agrega soporte para buscar por DPI y carrera)
    const usuariosFiltrados = usuarios.filter(u => 
        u.username.toLowerCase().includes(filtro.toLowerCase()) || 
        u.fullName.toLowerCase().includes(filtro.toLowerCase()) ||
        (u.dpi && u.dpi.includes(filtro)) ||
        (u.carrera && u.carrera.toLowerCase().includes(filtro.toLowerCase()))
    );

    if (usuariosFiltrados.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;" class="text-muted">No se encontraron registros en localStorage</td></tr>`;
        return;
    }

    usuariosFiltrados.forEach(u => {
        const tr = document.createElement("tr");

        // Renderizado alineado exactamente con las 8 columnas del HTML
        tr.innerHTML = `
            <td><strong>${u.username}</strong></td>
            <td>${u.fullName}</td>
            <td>${u.dpi || "N/A"}</td>
            <td><span class="badge" style="background-color: #C8A2C8; color: #3b1d3b; padding: 2px 6px; border-radius: 4px; font-weight: bold;">${u.carrera || "N/A"}</span></td>
            <td>${u.email}</td>
            <td>${u.phone}</td>
            <td style="font-family:monospace; font-size:0.75rem; max-width:120px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${u.password}</td>
            <td>
                <button class="btn btn-secondary btn-sm btn-edit" data-user="${u.username}">✏️</button>
                <button class="btn btn-danger btn-sm btn-delete" data-user="${u.username}">🗑️</button>
            </td>
        `;

        // Evento para borrar de forma interactiva
        tr.querySelector(".btn-delete").addEventListener("click", () => {
            if (confirm(`¿Estás seguro de que deseas eliminar al usuario ${u.username}?`)) {
                eliminarUsuarioStorage(u.username);
            }
        });

        // Evento para editar de forma interactiva (Prompt controlado para simular CRUD ágil)
        tr.querySelector(".btn-edit").addEventListener("click", () => {
            const nuevoNombre = prompt("Modificar Nombre Completo:", u.fullName);
            const nuevoDpi = prompt("Modificar DPI (Guatemala - 13 dígitos):", u.dpi || "");
            const nuevaCarrera = prompt("Modificar Carrera:", u.carrera || "");
            const nuevoEmail = prompt("Modificar Correo Electrónico:", u.email);
            const nuevoTelefono = prompt("Modificar Teléfono:", u.phone);

            if (nuevoNombre && nuevoEmail && nuevoTelefono) {
                editarUsuarioStorage(u.username, {
                    fullName: nuevoNombre,
                    dpi: nuevoDpi.replace(/\s+/g, ''), // Remueve espacios accidentales
                    carrera: nuevaCarrera,
                    email: nuevoEmail,
                    phone: nuevoTelefono
                });
                alert("Usuario actualizado con éxito.");
            }
        });

        tbody.appendChild(tr);
    });
}