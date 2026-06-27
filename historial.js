// ============================
// 1. VERIFICAR SESIÓN
// ============================
const usuarioId = localStorage.getItem('usuario_id');
const usuarioNombre = localStorage.getItem('usuario_nombre');

if (!usuarioId) {
    alert('⚠️ Debes iniciar sesión para ver tu historial');
    window.location.href = 'login.html';
}

// Mostrar nombre en consola (opcional)
console.log(`👋 Bienvenido ${usuarioNombre}`);

// ============================
// 2. CERRAR SESIÓN
// ============================
function cerrarSesion() {
    localStorage.removeItem('usuario_id');
    localStorage.removeItem('usuario_nombre');
    localStorage.removeItem('usuario_rol');
    alert('✅ Sesión cerrada correctamente');
    window.location.href = 'index.html';
}

// ============================
// 3. CARGAR HISTORIAL DE COMPRAS
// ============================
async function cargarHistorial() {
    try {
        // Obtener todas las compras del usuario
        const { data: compras, error: errorCompras } = await supabase
            .from('compras')
            .select(`
                id,
                total,
                fecha_compra,
                detalle_compras (
                    cantidad,
                    precio,
                    productos (
                        id,
                        nombre,
                        imagen
                    )
                )
            `)
            .eq('usuario_id', usuarioId)
            .order('fecha_compra', { ascending: false });

        if (errorCompras) throw errorCompras;

        // Mostrar resumen
        const totalCompras = compras.length;
        let totalGastado = 0;
        compras.forEach(compra => {
            totalGastado += Number(compra.total) || 0;
        });

        document.getElementById('totalCompras').textContent = totalCompras;
        document.getElementById('totalGastado').textContent = `C$ ${totalGastado.toLocaleString()}`;

        // Mostrar cada compra
        const container = document.getElementById('listaCompras');
        container.innerHTML = '';

        if (compras.length === 0) {
            container.innerHTML = `
                <div style="text-align:center;padding:40px;background:#f9f9f9;border-radius:8px;">
                    <p>🛒 No has realizado ninguna compra aún</p>
                    <a href="index.html" style="display:inline-block;margin-top:10px;padding:10px 20px;background:#007bff;color:#fff;text-decoration:none;border-radius:5px;">
                        Ir a la tienda
                    </a>
                </div>
            `;
            return;
        }

        // Recorrer cada compra
        compras.forEach(compra => {
            const divCompra = document.createElement('div');
            divCompra.className = 'compra-card';
            
            // Construir HTML de productos
            let productosHTML = '';
            let subtotal = 0;
            
            if (compra.detalle_compras && compra.detalle_compras.length > 0) {
                compra.detalle_compras.forEach(detalle => {
                    subtotal += Number(detalle.precio) * Number(detalle.cantidad);
                    const producto = detalle.productos || {};
                    productosHTML += `
                        <div class="producto-historial">
                            <img src="${producto.imagen || 'img/default.png'}" alt="${producto.nombre || 'Producto'}">
                            <div>
                                <h4>${producto.nombre || 'Producto eliminado'}</h4>
                                <p>Cantidad: ${detalle.cantidad}</p>
                                <p>Precio: C$ ${Number(detalle.precio).toLocaleString()}</p>
                            </div>
                        </div>
                    `;
                });
            } else {
                productosHTML = '<p style="color:#999;">No hay productos disponibles</p>';
            }

            // Formatear fecha
            const fecha = new Date(compra.fecha_compra);
            const fechaFormateada = fecha.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            divCompra.innerHTML = `
                <h2>Compra #${compra.id}</h2>
                <p class="fecha-compra">📅 ${fechaFormateada}</p>
                <h3>Productos:</h3>
                <div class="productos-compra">
                    ${productosHTML}
                </div>
                <h2 class="total-historial">
                    Total: C$ ${Number(compra.total).toLocaleString()}
                </h2>
            `;

            container.appendChild(divCompra);
        });

    } catch (error) {
        console.error('Error cargando historial:', error);
        document.getElementById('listaCompras').innerHTML = `
            <div style="text-align:center;padding:40px;color:red;">
                ❌ Error al cargar el historial: ${error.message}
            </div>
        `;
    }
}

// ============================
// 4. INICIALIZAR
// ============================
document.addEventListener('DOMContentLoaded', () => {
    cargarHistorial();
});