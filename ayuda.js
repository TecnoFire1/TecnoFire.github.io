// ============================
// FORMULARIO DE SUGERENCIAS
// ============================
document.getElementById('formSugerencia').addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombreSugerencia').value.trim();
    const correo = document.getElementById('correoSugerencia').value.trim();
    const mensaje = document.getElementById('mensajeSugerencia').value.trim();

    const mensajeExito = document.getElementById('mensajeExito');
    const mensajeError = document.getElementById('mensajeError');

    // Ocultar mensajes anteriores
    mensajeExito.style.display = 'none';
    mensajeError.style.display = 'none';

    // Validar campos
    if (!nombre || !correo || !mensaje) {
        mensajeError.textContent = '❌ Por favor, completa todos los campos';
        mensajeError.style.display = 'block';
        return;
    }

    try {
        // Guardar sugerencia en Supabase
        const { data, error } = await supabase
            .from('sugerencias')
            .insert([{
                nombre: nombre,
                correo: correo,
                mensaje: mensaje,
                fecha: new Date().toISOString()
            }]);

        if (error) throw error;

        // Mostrar éxito y limpiar formulario
        mensajeExito.style.display = 'block';
        document.getElementById('formSugerencia').reset();

        // Ocultar el mensaje de éxito después de 5 segundos
        setTimeout(() => {
            mensajeExito.style.display = 'none';
        }, 5000);

    } catch (error) {
        console.error('Error al enviar sugerencia:', error);
        mensajeError.textContent = '❌ Error al enviar: ' + error.message;
        mensajeError.style.display = 'block';
    }
});