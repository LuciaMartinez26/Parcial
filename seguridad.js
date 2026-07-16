document.addEventListener("DOMContentLoaded", () => {
    initCryptoModule();
    initLoginSimulation();
});

function generarHashPassword(password) {
    const SALT = "SecureWeb2026_Key!";
    const cadenaCompleta = password + SALT;
    let hashCalculado = 0;

    for (let i = 0; i < cadenaCompleta.length; i++) {
        const caracter = cadenaCompleta.charCodeAt(i);
        hashCalculado = ((hashCalculado << 5) - hashCalculado) + caracter;
        hashCalculado = hashCalculado & hashCalculado;
    }
    return "sw_hash_" + Math.abs(hashCalculado).toString(16);
}

// REGLAS PURAS DE SUSTITUCIÓN SOLICITADAS
const REGLAS_CIFRADO = {
    'A': '@', 'a': '@',
    'E': '#', 'e': '#',
    'I': '&', 'i': '&',
    'O': '*', 'o': '*',
    'U': '%', 'u': '%'
};

function ejecutarEncriptacion(textoOriginal) {
    let textoResultado = "";
    for (let i = 0; i < textoOriginal.length; i++) {
        const char = textoOriginal[i];
        if (REGLAS_CIFRADO[char] !== undefined) {
            textoResultado += REGLAS_CIFRADO[char];
        } else {
            textoResultado += char;
        }
    }
    return textoResultado;
}

function ejecutarDesencriptacion(textoCifrado) {
    let textoResultado = textoCifrado;
    textoResultado = textoResultado.replace(/@/g, 'a');
    textoResultado = textoResultado.replace(/#/g, 'e');
    textoResultado = textoResultado.replace(/&/g, 'i');
    textoResultado = textoResultado.replace(/\*/g, 'o');
    textoResultado = textoResultado.replace(/%/g, 'u');
    return textoResultado;
}

function initCryptoModule() {
    const txtInput = document.getElementById("cryptoInput");
    const txtOutput = document.getElementById("cryptoOutput");
    const btnEnc = document.getElementById("btnEncrypt");
    const btnDec = document.getElementById("btnDecrypt");

    const lblBefore = document.getElementById("metaCountBefore");
    const lblAfter = document.getElementById("metaCountAfter");
    const lblTimestamp = document.getElementById("metaTimestamp");

    if (!btnEnc || !btnDec) return;

    btnEnc.addEventListener("click", () => {
        const original = txtInput.value;
        if (!original.trim()) return;

        const cifrado = ejecutarEncriptacion(original);
        txtOutput.value = cifrado;

        lblBefore.textContent = original.length;
        lblAfter.textContent = cifrado.length;
        lblTimestamp.textContent = new Date().toLocaleString();

        let contados = parseInt(localStorage.getItem("sw_total_encriptados")) || 0;
        localStorage.setItem("sw_total_encriptados", contados + 1);

        if (typeof registrarAccionSesion === "function") registrarAccionSesion("Ejecutó encriptación");
        if (typeof actualizarDashboard === "function") actualizarDashboard();
    });

    btnDec.addEventListener("click", () => {
        const cifrado = txtInput.value;
        if (!cifrado.trim()) return;

        const descifrado = ejecutarDesencriptacion(cifrado);
        txtOutput.value = descifrado;

        lblBefore.textContent = cifrado.length;
        lblAfter.textContent = descifrado.length;
        lblTimestamp.textContent = new Date().toLocaleString();
    });
}

function initLoginSimulation() {
    const loginForm = document.getElementById("loginForm");
    const feedback = document.getElementById("loginFeedback");

    if (!loginForm) return;

    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const userVal = document.getElementById("logUsername").value.trim();
        const passVal = document.getElementById("logPassword").value;

        let usuarios = [];
        if (typeof obtenerUsuariosStorage === "function") usuarios = obtenerUsuariosStorage();

        const usuarioEncontrado = usuarios.find(u => u.username === userVal);

        if (usuarioEncontrado) {
            const loginHash = generarHashPassword(passVal);

            if (usuarioEncontrado.password === loginHash) {
                feedback.innerHTML = `<span style="color:var(--color-success); font-weight:bold;">Acceso correcto.</span>`;
                
                if (typeof registrarAccesoCookies === "function") {
                    registrarAccesoCookies(usuarioEncontrado.username);
                }
                
                usuarioEncontrado.ultimoAcceso = new Date().toLocaleString();
                localStorage.setItem("sw_users", JSON.stringify(usuarios));
                
                if (typeof actualizarTablasStorage === "function") actualizarTablasStorage();
                if (typeof actualizarDashboard === "function") actualizarDashboard();
                loginForm.reset();
            } else {
                feedback.innerHTML = `<span style="color:var(--color-danger);">Contraseña incorrecta.</span>`;
            }
        } else {
            feedback.innerHTML = `<span style="color:var(--color-danger);">El usuario no existe.</span>`;
        }
    });
}