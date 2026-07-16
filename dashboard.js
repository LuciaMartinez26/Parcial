document.addEventListener("DOMContentLoaded", () => {
    initRegexEngine();
    initContactForm();
    actualizarDashboard();
});

function initRegexEngine() {
    const btnExecute = document.getElementById("btnExecuteRegex");
    const btnReplace = document.getElementById("btnReplaceRegex");
    const txtPattern = document.getElementById("regexPattern");
    const txtFlags = document.getElementById("regexFlags");
    const txtText = document.getElementById("regexText");
    const boxMatches = document.getElementById("regexMatches");
    const lblStatus = document.getElementById("regexStatus");

    if (!btnExecute || !btnReplace) return;

    btnExecute.addEventListener("click", () => {
        const patronRaw = txtPattern.value.trim();
        const banderas = txtFlags.value.trim();
        const texto = txtText.value;

        boxMatches.innerHTML = "";
        if (!patronRaw || !texto) return;

        try {
            const regex = new RegExp(patronRaw, banderas);
            const existeCoincidencia = regex.test(texto);

            if (!existeCoincidencia) {
                lblStatus.textContent = "Resultado: No se encontraron coincidencias (test() = false).";
                lblStatus.style.color = "var(--color-warning)";
                return;
            }

            lblStatus.textContent = "¡Coincidencias encontradas exitosamente (test() = true)!";
            lblStatus.style.color = "var(--color-success)";
            regex.lastIndex = 0; 

            let coincidencia;
            let htmlResultado = "";
            while ((coincidencia = regex.exec(texto)) !== null) {
                htmlResultado += `<div>• Encontrado: <strong>"${coincidencia[0]}"</strong> en posición [${coincidencia.index}].</div>`;
                if (coincidencia[0].length === 0) regex.lastIndex++;
                if (!banderas.includes('g')) break;
            }
            boxMatches.innerHTML = htmlResultado;
        } catch (error) {
            lblStatus.textContent = `Error RegExp: ${error.message}`;
        }
    });

    btnReplace.addEventListener("click", () => {
        try {
            const regex = new RegExp(txtPattern.value.trim(), txtFlags.value.trim());
            const modificado = txtText.value.replace(regex, (match) => `[MATCH:${match}]`);
            boxMatches.innerHTML = `<div style="color:#2ecc71;">Texto reemplazado:</div><div>${modificado}</div>`;
        } catch (e) { alert(e.message); }
    });
}

function initContactForm() {
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            document.getElementById("contactFeedback").textContent = "¡Mensaje enviado con éxito! Nos pondremos en contacto pronto.";
            contactForm.reset();
            if (typeof registrarAccionSesion === "function") registrarAccionSesion("Usuario envió mensaje de contacto");
        });
    }
}

function actualizarDashboard() {
    const lblUsers = document.getElementById("statUsersCount");
    const lblCookies = document.getElementById("statCookiesCount");
    const lblLocal = document.getElementById("statLocalCount");
    const lblSession = document.getElementById("statSessionCount");
    const lblCrypto = document.getElementById("statCryptoCount");

    // Sincronizado con la clave 'sw_users' o 'usuarios'
    const usuariosRaw = localStorage.getItem("sw_users") || localStorage.getItem("usuarios");
    const listaUsuarios = usuariosRaw ? JSON.parse(usuariosRaw) : [];
    if (lblUsers) lblUsers.textContent = listaUsuarios.length;

    let totalCookies = document.cookie.trim() !== "" ? document.cookie.split(";").length : 0;
    if (lblCookies) lblCookies.textContent = totalCookies;
    if (lblLocal) lblLocal.textContent = localStorage.length;
    if (lblSession) lblSession.textContent = sessionStorage.length;
    if (lblCrypto) lblCrypto.textContent = localStorage.getItem("sw_total_encriptados") || 0;

    generarTablaReporteDinamico(listaUsuarios);
}

function generarTablaReporteDinamico(usuarios) {
    const tbody = document.querySelector("#dashboardReportTable tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    if (usuarios.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;" class="text-muted">No existen registros de usuarios en el sistema.</td></tr>`;
        return;
    }

    usuarios.forEach(u => {
        const tr = document.createElement("tr");
        // Muestra dinámicamente el usuario, la carrera registrada, la fecha y el DPI formateado o guardado
        tr.innerHTML = `
            <td><strong>@${u.username}</strong></td>
            <td><span class="badge-carrera" style="background-color: #C8A2C8; color: #3b1d3b; padding: 3px 8px; border-radius: 12px; font-size: 0.85em; font-weight: bold;">${u.carrera || 'No asignada'}</span></td>
            <td>${u.fechaRegistro || 'N/A'}</td>
            <td><code style="color: #722F37; font-weight: bold;">${u.dpi ? u.dpi : 'Sin DPI'}</code></td>
        `;
        tbody.appendChild(tr);
    });
}