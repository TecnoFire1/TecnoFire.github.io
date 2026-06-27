// ============================
// CARRITO DE COMPRAS
// ============================

// 1. Cargar productos del carrito
function cargarCarrito() {
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const container = document.getElementById('listaCarrito');
    const totalElement = document.getElementById('totalCarrito');

    if (!container) {
        console.warn('⚠️ No se encontró el contenedor #listaCarrito');
        return;
    }

    if (carrito.length === 0) {
        container.innerHTML = `
            <div style="text-align:center;padding:40px;">
                <p>🛒 Tu carrito está vacío</p>
                <a href="index.html" style="display:inline-block;margin-top:10px;padding:10px 20px;background:#e63946;color:#fff;text-decoration:none;border-radius:5px;">
                    Ir a la tienda
                </a>
            </div>
        `;
        if (totalElement) totalElement.textContent = 'C$ 0';
        return;
    }

    let total = 0;
    let html = '';

    carrito.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        html += `
            <div class="producto-carrito" style="display:flex;align-items:center;gap:20px;padding:15px;border-bottom:1px solid #ddd;">
                <img src="${item.imagen || 'img/default.png'}" alt="${item.nombre}" width="80" style="border-radius:8px;">
                <div style="flex:1;">
                    <h3>${item.nombre}</h3>
                    <p>C$ ${Number(item.precio).toFixed(2)}</p>
                    <div style="display:flex;align-items:center;gap:10px;">
                        <button onclick="cambiarCantidad(${index}, -1)" style="padding:5px 10px;background:#ddd;border:none;border-radius:5px;cursor:pointer;">-</button>
                        <span>${item.cantidad}</span>
                        <button onclick="cambiarCantidad(${index}, 1)" style="padding:5px 10px;background:#ddd;border:none;border-radius:5px;cursor:pointer;">+</button>
                        <button onclick="eliminarDelCarrito(${index})" style="background:red;color:#fff;border:none;padding:5px 10px;border-radius:5px;cursor:pointer;">
                            🗑️
                        </button>
                    </div>
                </div>
                <p style="font-weight:bold;">C$ ${subtotal.toFixed(2)}</p>
            </div>
        `;
    });

    container.innerHTML = html;
    if (totalElement) {
        totalElement.textContent = `C$ ${total.toFixed(2)}`;
    }

    localStorage.setItem('totalCarrito', total.toFixed(2));
}

// 2. Cambiar cantidad
function cambiarCantidad(index, cambio) {
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    if (carrito[index]) {
        carrito[index].cantidad += cambio;
        
        if (carrito[index].cantidad <= 0) {
            carrito.splice(index, 1);
        }
        
        localStorage.setItem('carrito', JSON.stringify(carrito));
        cargarCarrito();
    }
}

// 3. Eliminar producto del carrito
function eliminarDelCarrito(index) {
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    carrito.splice(index, 1);
    localStorage.setItem('carrito', JSON.stringify(carrito));
    cargarCarrito();
}

// 4. Vaciar carrito
function vaciarCarrito() {
    if (confirm('¿Seguro que deseas vaciar el carrito?')) {
        localStorage.removeItem('carrito');
        cargarCarrito();
    }
}

// 5. Finalizar compra
async function finalizarCompra() {
    const usuarioId = localStorage.getItem('usuario_id');
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const total = localStorage.getItem('totalCarrito') || 0;

    if (!usuarioId) {
        alert('⚠️ Debes iniciar sesión para comprar');
        window.location.href = 'login.html';
        return;
    }

    if (carrito.length === 0) {
        alert('⚠️ Tu carrito está vacío');
        return;
    }

    try {
        // 1. Crear la compra
        const { data: compra, error: compraError } = await supabase
            .from('compras')
            .insert([{
                usuario_id: parseInt(usuarioId),
                total: parseFloat(total),
                fecha_compra: new Date().toISOString()
            }])
            .select()
            .single();

        if (compraError) throw compraError;

        // 2. Crear el detalle de compra
        const detalles = carrito.map(item => ({
            compra_id: compra.id,
            producto_id: item.id,
            cantidad: item.cantidad,
            precio: item.precio
        }));

        const { error: detalleError } = await supabase
            .from('detalle_compras')
            .insert(detalles);

        if (detalleError) throw detalleError;

        // 3. Actualizar stock de productos
        for (const item of carrito) {
            const { data: producto, error: fetchError } = await supabase
                .from('productos')
                .select('stock')
                .eq('id', item.id)
                .single();

            if (fetchError) throw fetchError;

            const nuevoStock = Math.max(0, producto.stock - item.cantidad);

            const { error: updateError } = await supabase
                .from('productos')
                .update({ stock: nuevoStock })
                .eq('id', item.id);

            if (updateError) throw updateError;
        }

        // 4. Vaciar carrito y mostrar éxito
        localStorage.removeItem('carrito');
        alert('✅ ¡Compra realizada con éxito!');
        window.location.href = 'historial.html';

    } catch (error) {
        console.error('Error al finalizar compra:', error);
        alert('❌ Error al procesar la compra: ' + error.message);
    }
}

// 6. Inicializar carrito al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    cargarCarrito();
    
    const vaciarBtn = document.getElementById('vaciarCarrito');
    if (vaciarBtn) {
        vaciarBtn.addEventListener('click', vaciarCarrito);
    }
    
    const comprarBtn = document.getElementById('comprarBtn');
    if (comprarBtn) {
        comprarBtn.addEventListener('click', finalizarCompra);
    }
});