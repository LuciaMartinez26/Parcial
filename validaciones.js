const REGEX_PATTERNS = {
    fullName: /^[a-zA-ZÁéíóúÁÉÍÓÚñÑ]{2,}(?:\s+[a-zA-ZÁéíóúÁÉÍÓÚñÑ]{2,})+$/,
    // Se expande la expresión regular para admitir gmail, hotmail, outlook, yahoo, edu.gt y dominios de empresas privadas
    email: /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.[a-zA-Z]{2,}|gmail\.com|hotmail\.com|outlook\.com|yahoo\.com|edu\.gt)$/,
    phone: /^[0-9]{8}$/,
    dpi: /^[0-9]{13}$/, // Expresión regular para validar 13 dígitos seguidos del DPI guatemalteco
    username: /^[a-zA-Z](?=.*[0-9])[a-zA-Z0-9]{7,14}$/,
    passwordStrict: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{10,}$/
};

document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initFormValidation();
});

function initNavigation() {
    const menuToggle = document.getElementById("menuToggle");
    const navBar = document.getElementById("navBar");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll(".app-section");

    menuToggle.addEventListener("click", () => {
        navBar.classList.toggle("active");
    });

    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            navBar.classList.remove("active");

            navLinks.forEach(l => l.classList.remove("active"));
            link.classList.add("active");

            const targetId = link.getAttribute("href").substring(1);
            sections.forEach(section => {
                if (section.id === targetId) {
                    section.classList.remove("hidden");
                } else {
                    section.classList.add("hidden");
                }
            });

            if (typeof registrarAccionSesion === "function") {
                registrarAccionSesion(`Navegó a la sección: ${targetId}`);
            }
        });
    });
}

function initFormValidation() {
    const form = document.getElementById("registerForm");
    const passwordInput = document.getElementById("regPassword");
    
    const inputs = {
        fullName: document.getElementById("regFullName"),
        email: document.getElementById("regEmail"),
        phone: document.getElementById("regPhone"),
        dpi: document.getElementById("regDpi"),
        username: document.getElementById("regUsername"),
        password: passwordInput,
        confirmPassword: document.getElementById("regConfirmPassword")
    };

    passwordInput.addEventListener("input", () => {
        evaluarFortalezaPassword(passwordInput.value);
    });

    Object.keys(inputs).forEach(key => {
        inputs[key].addEventListener("blur", () => {
            validarCampo(key, inputs, true);
        });
        inputs[key].addEventListener("input", () => {
            const group = inputs[key].closest(".form-group");
            if (group) group.classList.remove("invalid");
        });
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        let formularioValido = true;
        
        Object.keys(inputs).forEach(key => {
            const esValido = validarCampo(key, inputs, false);
            if (!esValido) {
                formularioValido = false;
                validarCampo(key, inputs, true); // Forzar efecto visual de error
            }
        });

        // Validar campo de Fecha de Nacimiento
        const birthDateInput = document.getElementById("regBirthDate");
        const birthDateGroup = birthDateInput.closest(".form-group");
        if (!birthDateInput.value) {
            formularioValido = false;
            if (birthDateGroup) birthDateGroup.classList.add("invalid");
        } else {
            if (birthDateGroup) birthDateGroup.classList.remove("invalid");
        }

        // Validar campo de Carrera
        const carreraInput = document.getElementById("regCarrera");
        const carreraGroup = carreraInput.closest(".form-group");
        if (!carreraInput.value) {
            formularioValido = false;
            if (carreraGroup) carreraGroup.classList.add("invalid");
        } else {
            if (carreraGroup) carreraGroup.classList.remove("invalid");
        }

        if (formularioValido) {
            const nuevoUsuario = {
                fullName: inputs.fullName.value.trim(),
                email: inputs.email.value.trim(),
                phone: inputs.phone.value.trim(),
                dpi: inputs.dpi.value.replace(/\s+/g, ''), // Almacena el DPI eliminando los espacios
                carrera: carreraInput.value,
                birthDate: birthDateInput.value,
                username: inputs.username.value.trim(),
                password: inputs.password.value,
                fechaRegistro: new Date().toLocaleDateString('es-GT')
            };

            if (typeof guardarUsuarioEnStorage === "function") {
                const guardadoExitoso = guardarUsuarioEnStorage(nuevoUsuario);
                if (guardadoExitoso) {
                    alert("¡Usuario registrado exitosamente guardado en localStorage!");
                    form.reset();
                    evaluarFortalezaPassword("");
                } else {
                    alert("Error: El nombre de usuario o DPI ya se encuentra registrado.");
                }
            } else {
                // Alternativa por si no se detecta la función en storage.js
                let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
                const existe = usuarios.some(u => u.username === nuevoUsuario.username || u.dpi === nuevoUsuario.dpi);
                if (!existe) {
                    usuarios.push(nuevoUsuario);
                    localStorage.setItem("usuarios", JSON.stringify(usuarios));
                    alert("¡Usuario registrado exitosamente!");
                    form.reset();
                    evaluarFortalezaPassword("");
                } else {
                    alert("Error: El nombre de usuario o DPI ya se encuentra registrado.");
                }
            }
        } else {
            alert("Por favor, corrige los errores en el formulario antes de continuar.");
        }
    });
}

function validarCampo(campo, inputs, usarEfectoVisual) {
    const inputElement = inputs[campo];
    // Se limpian espacios intermedios solo para el DPI a fin de procesarlo libremente
    let value = inputElement.value.trim();
    if (campo === "dpi") {
        value = value.replace(/\s+/g, ''); // Permite escribir el DPI con espacios e internamente lo valida
    }
    const group = inputElement.closest(".form-group");
    let esValido = true;

    switch (campo) {
        case "fullName":
            esValido = REGEX_PATTERNS.fullName.test(value) && value.length >= 10;
            break;
        case "email":
            esValido = REGEX_PATTERNS.email.test(value);
            break;
        case "phone":
            esValido = REGEX_PATTERNS.phone.test(value);
            break;
        case "dpi":
            esValido = REGEX_PATTERNS.dpi.test(value);
            break;
        case "username":
            esValido = REGEX_PATTERNS.username.test(value);
            break;
        case "password":
            esValido = REGEX_PATTERNS.passwordStrict.test(value);
            break;
        case "confirmPassword":
            esValido = (value === inputs.password.value && value !== "");
            break;
        default:
            esValido = value !== "";
    }

    if (!esValido && usarEfectoVisual) {
        if (group) group.classList.add("invalid");
    } else if (esValido && group) {
        group.classList.remove("invalid");
    }

    return esValido;
}

function evaluarFortalezaPassword(password) {
    const strengthLabel = document.getElementById("strengthLabel");
    const strengthBar = document.getElementById("strengthBar");

    if (!password) {
        strengthLabel.textContent = "Débil";
        strengthLabel.className = "strength-weak";
        strengthBar.className = "progress-bar width-33 color-weak";
        return;
    }

    let puntos = 0;
    if (password.length >= 6) puntos++;
    if (password.length >= 10) puntos++;
    if (/[A-Z]/.test(password)) puntos++;
    if (/[a-z]/.test(password)) puntos++;
    if (/\d/.test(password)) puntos++;
    if (/[\W_]/.test(password)) puntos++;

    if (puntos <= 3) {
        strengthLabel.textContent = "🔴 Débil";
        strengthBar.className = "progress-bar width-33 color-weak";
    } else if (puntos > 3 && puntos < 6) {
        strengthLabel.textContent = "🟡 Media";
        strengthBar.className = "progress-bar width-66 color-warning";
    } else if (puntos >= 6) {
        strengthLabel.textContent = "🟢 Fuerte";
        strengthBar.className = "progress-bar width-100 color-strong";
    }
}