// ============================
// LOGIN CON SUPABASE
// ============================
document.getElementById('formLogin').addEventListener('submit', async (e) => {
    e.preventDefault();

    const correo = document.getElementById('correo').value.trim();
    const contrasena = document.getElementById('contrasena').value.trim();
    const errorMsg = document.getElementById('errorMsg');

    // Ocultar mensaje de error anterior
    errorMsg.style.display = 'none';
    errorMsg.textContent = '';

    // Validar campos vacíos
    if (!correo || !contrasena) {
        mostrarError('❌ Por favor, completa todos los campos');
        return;
    }

    try {
        // 1. Buscar usuario en la tabla 'usuarios'
        const { data: usuarios, error: searchError } = await supabase
            .from('usuarios')
            .select('*')
            .eq('correo', correo);

        if (searchError) throw searchError;

        // 2. Verificar si el usuario existe
        if (!usuarios || usuarios.length === 0) {
            mostrarError('❌ Usuario no encontrado');
            return;
        }

        const usuario = usuarios[0];

        // 3. Verificar contraseña (comparación directa)
        if (usuario.contraseña !== contrasena) {
            mostrarError('❌ Contraseña incorrecta');
            return;
        }

        // 4. ¡Login exitoso! Guardar sesión
        localStorage.setItem('usuario_id', usuario.id);
        localStorage.setItem('usuario_nombre', usuario.nombre);
        localStorage.setItem('usuario_rol', usuario.rol || 'cliente');

        console.log('✅ Login exitoso:', usuario.nombre);

        // 5. Redirigir según rol
        if (usuario.rol === 'admin') {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'index.html';
        }

    } catch (error) {
        console.error('Error en login:', error);
        mostrarError('❌ Error al iniciar sesión: ' + error.message);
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