// ============================
// REGISTRO CON SUPABASE
// ============================
document.getElementById('formRegistro').addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value.trim();
    const correo = document.getElementById('correo').value.trim();
    const contrasena = document.getElementById('contrasena').value;
    const confirmarContrasena = document.getElementById('confirmarContrasena').value;
    const errorMsg = document.getElementById('errorMsg');
    const successMsg = document.getElementById('successMsg');

    // Ocultar mensajes anteriores
    errorMsg.style.display = 'none';
    successMsg.style.display = 'none';
    errorMsg.textContent = '';
    successMsg.textContent = '';

    // Validaciones
    if (!nombre || !correo || !contrasena || !confirmarContrasena) {
        mostrarError('❌ Por favor, completa todos los campos');
        return;
    }

    if (contrasena !== confirmarContrasena) {
        mostrarError('❌ Las contraseñas no coinciden');
        return;
    }

    if (contrasena.length < 6) {
        mostrarError('❌ La contraseña debe tener al menos 6 caracteres');
        return;
    }

    try {
        // 1. Verificar si el correo ya está registrado
        const { data: usuariosExistentes, error: checkError } = await supabase
            .from('usuarios')
            .select('*')
            .eq('correo', correo);

        if (checkError) throw checkError;

        if (usuariosExistentes && usuariosExistentes.length > 0) {
            mostrarError('❌ Este correo ya está registrado');
            return;
        }

        // 2. Registrar nuevo usuario
        const { data: nuevoUsuario, error: insertError } = await supabase
            .from('usuarios')
            .insert([{
                nombre: nombre,
                correo: correo,
                contraseña: contrasena, // ⚠️ En producción, ¡usa hash!
                rol: 'cliente'
            }])
            .select();

        if (insertError) throw insertError;

        // 3. Mostrar éxito
        successMsg.textContent = '✅ Registro exitoso. Redirigiendo al login...';
        successMsg.style.display = 'block';

        // 4. Redirigir al login después de 2 segundos
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);

    } catch (error) {
        console.error('Error en registro:', error);
        mostrarError('❌ Error al registrarse: ' + error.message);
    }
});

// ============================
// FUNCIÓN PARA MOSTRAR ERRORES
// ============================
function mostrarError(mensaje) {
    const errorMsg = document.getElementById('errorMsg');
    errorMsg.textContent = mensaje;
    errorMsg.style.display = 'block';
}