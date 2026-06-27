// ============================
// NAVEGACIÓN - MOSTRAR USUARIO
// ============================
function mostrarUsuarioNav() {
    const zona = document.getElementById('zonaUsuario');
    const nombre = localStorage.getItem('usuario_nombre');
    const usuarioId = localStorage.getItem('usuario_id');

    if (!zona) return;

    if (usuarioId && nombre) {
        zona.innerHTML = `
            <span>👋 Hola, ${nombre}</span>
            <a href="historial.html">📋 Mis compras</a>
            <a href="#" onclick="cerrarSesionNav()">Cerrar sesión</a>
        `;
    } else {
        zona.innerHTML = `
            <a href="login.html">Login</a>
            <a href="registro.html">Registro</a>
        `;
    }
}

// ============================
// CERRAR SESIÓN
// ============================
function cerrarSesionNav() {
    localStorage.removeItem('usuario_id');
    localStorage.removeItem('usuario_nombre');
    localStorage.removeItem('usuario_rol');
    alert('✅ Sesión cerrada correctamente');
    window.location.href = 'index.html';
}

// ============================
// INICIALIZAR NAV
// ============================
document.addEventListener('DOMContentLoaded', () => {
    mostrarUsuarioNav();
});