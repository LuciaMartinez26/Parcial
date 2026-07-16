document.addEventListener("DOMContentLoaded", () => {
    verificarEstadoCookies();
    actualizarTablaVisualCookies();

    const cookieForm = document.getElementById("cookieForm");
    if (cookieForm) {
        cookieForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const key = document.getElementById("cookieKey").value.trim();
            const val = document.getElementById("cookieValue").value.trim();
            if (key && val) {
                setearCookie(key, val, 7);
                cookieForm.reset();
                actualizarTablaVisualCookies();
            }
        });
    }

    if (document.getElementById("btnRefreshCookies")) {
        document.getElementById("btnRefreshCookies").addEventListener("click", actualizarTablaVisualCookies);
    }
    if (document.getElementById("btnClearAllCookies")) {
        document.getElementById("btnClearAllCookies").addEventListener("click", () => {
            if (confirm("¿Borrar todas las cookies?")) eliminarTodasLasCookies();
        });
    }
});

function setearCookie(nombre, valor, dias) {
    let expires = "";
    if (dias) {
        const date = new Date();
        date.setTime(date.getTime() + (dias * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    // Intenta guardar en la cookie nativa
    document.cookie = nombre + "=" + encodeURIComponent(valor) + expires + "; path=/; SameSite=Strict";
    
    // RESPALDO LOCAL: Si estamos ejecutando desde archivo local, guardamos un espejo simulado
    if (window.location.protocol === "file:") {
        let galletasLocales = JSON.parse(localStorage.getItem("sw_cookies_simuladas") || "{}");
        galletasLocales[nombre] = valor;
        localStorage.setItem("sw_cookies_simuladas", JSON.stringify(galletasLocales));
    }

    if (typeof registrarAccionSesion === "function") registrarAccionSesion(`Cookie cambiada: [${nombre}]`);
}

function obtenerCookie(nombre) {
    // Si estamos en local, lee primero del simulador
    if (window.location.protocol === "file:") {
        let galletasLocales = JSON.parse(localStorage.getItem("sw_cookies_simuladas") || "{}");
        if (galletasLocales[nombre] !== undefined) return galletasLocales[nombre];
    }

    const nombreEQ = nombre + "=";
    const cookiesArray = document.cookie.split(';');
    for (let i = 0; i < cookiesArray.length; i++) {
        let c = cookiesArray[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nombreEQ) === 0) return decodeURIComponent(c.substring(nombreEQ.length, c.length));
    }
    return null;
}

function eliminarCookie(nombre) {
    document.cookie = nombre + "=; Max-Age=-99999999; path=/; SameSite=Strict";
    
    if (window.location.protocol === "file:") {
        let galletasLocales = JSON.parse(localStorage.getItem("sw_cookies_simuladas") || "{}");
        delete galletasLocales[nombre];
        localStorage.setItem("sw_cookies_simuladas", JSON.stringify(galletasLocales));
    }

    actualizarTablaVisualCookies();
    verificarEstadoCookies();
}

function eliminarTodasLasCookies() {
    const cookies = document.cookie.split(";");
    for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i];
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
        document.cookie = name + "=; Max-Age=-99999999; path=/; SameSite=Strict";
    }
    
    if (window.location.protocol === "file:") {
        localStorage.removeItem("sw_cookies_simuladas");
    }

    actualizarTablaVisualCookies();
    verificarEstadoCookies();
}

function registrarAccesoCookies(username) {
    let visitas = parseInt(obtenerCookie("sw_num_visitas")) || 0;
    visitas++;

    const ahora = new Date();
    const fechaFormateada = ahora.toLocaleDateString() + " " + ahora.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

    setearCookie("sw_nombre_usuario", username, 30);
    setearCookie("sw_ultimo_acceso", fechaFormateada, 30);
    setearCookie("sw_num_visitas", visitas.toString(), 30);

    verificarEstadoCookies();
}

function verificarEstadoCookies() {
    const banner = document.getElementById("welcomeBanner");
    const msg = document.getElementById("welcomeMessage");
    const lblAccess = document.getElementById("cookieLastAccess");
    const lblVisits = document.getElementById("cookieVisits");

    let usuario = obtenerCookie("sw_nombre_usuario");
    let ultimoAcceso = obtenerCookie("sw_ultimo_acceso");
    let visitas = obtenerCookie("sw_num_visitas");

    if (!usuario && window.location.protocol === "file:") {
        const usuariosRaw = localStorage.getItem("sw_users");
        const lista = usuariosRaw ? JSON.parse(usuariosRaw) : [];
        if (lista.length > 0) {
            const ultimoUsuario = lista[lista.length - 1];
            usuario = ultimoUsuario.username;
            ultimoAcceso = ultimoUsuario.ultimoAcceso !== "Nunca" ? ultimoUsuario.ultimoAcceso : new Date().toLocaleString();
            visitas = "1 (Simulado Local)";
        }
    }

    if (usuario && banner) {
        banner.classList.remove("hidden");
        if (msg) msg.textContent = `¡Bienvenido nuevamente, ${usuario}!`;
        if (lblAccess) lblAccess.textContent = ultimoAcceso;
        if (lblVisits) lblVisits.textContent = visitas;
    } else if (banner) {
        banner.classList.add("hidden");
    }
}

function actualizarTablaVisualCookies() {
    const tbody = document.querySelector("#cookiesTable tbody");
    if (!tbody) return;
    tbody.innerHTML = "";
    
    // Si estamos en entorno web real y hay cookies reales
    if (document.cookie.trim() !== "") {
        document.cookie.split(';').forEach(item => {
            const partes = item.split('=');
            const clave = partes[0].trim();
            const valor = partes[1] ? decodeURIComponent(partes[1].trim()) : "";
            if (clave) añadirFilaTablaCookies(tbody, clave, valor);
        });
    } 
    // Si estamos en entorno LOCAL (file://), usamos el simulador de respaldo
    else if (window.location.protocol === "file:") {
        let galletasLocales = JSON.parse(localStorage.getItem("sw_cookies_simuladas") || "{}");
        
        // Inicializar por defecto las de sesión si la simulación está limpia
        if (Object.keys(galletasLocales).length === 0) {
            galletasLocales["sw_nombre_usuario"] = "Pperez26";
            galletasLocales["sw_ultimo_acceso"] = new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString();
            galletasLocales["sw_num_visitas"] = "1";
            localStorage.setItem("sw_cookies_simuladas", JSON.stringify(galletasLocales));
        }

        Object.entries(galletasLocales).forEach(([clave, valor]) => {
            añadirFilaTablaCookies(tbody, clave, valor);
        });
    } else {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;" class="text-muted">No hay cookies activas</td></tr>`;
    }

    if (typeof actualizarDashboard === "function") actualizarDashboard();
}

function añadirFilaTablaCookies(tbody, clave, valor) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
        <td><code>${clave}</code></td>
        <td>${valor}</td>
        <td>
            <button class="btn btn-secondary btn-sm btn-edit-cookie" data-key="${clave}" data-val="${valor}">✏️ Editar</button>
            <button class="btn btn-danger btn-sm btn-del-cookie">🗑️</button>
        </td>
    `;
    tr.querySelector(".btn-del-cookie").addEventListener("click", () => eliminarCookie(clave));
    tr.querySelector(".btn-edit-cookie").addEventListener("click", () => {
        const nVal = prompt(`Nuevo valor para ${clave}:`, valor);
        if (nVal !== null) {
            setearCookie(clave, nVal, 7);
            actualizarTablaVisualCookies();
            verificarEstadoCookies();
        }
    });
    tbody.appendChild(tr);
}