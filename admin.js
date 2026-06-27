// ============================
// 1. VERIFICAR SESIÓN (simulada)
// ============================
const usuarioRol = localStorage.getItem("usuario_rol");

if (usuarioRol !== "admin") {
    alert("Acceso denegado. Redirigiendo a login...");
    window.location.href = "login.html";
}

// ============================
// 2. CARGAR ESTADÍSTICAS
// ============================
async function cargarEstadisticas() {
    try {
        // Contar usuarios
        const { count: usuarios } = await supabase
            .from('usuarios')
            .select('*', { count: 'exact', head: true });

        // Contar productos
        const { count: productos } = await supabase
            .from('productos')
            .select('*', { count: 'exact', head: true });

        // Contar compras
        const { count: compras } = await supabase
            .from('compras')
            .select('*', { count: 'exact', head: true });

        // Sumar ingresos
        const { data: ingresosData } = await supabase
            .from('compras')
            .select('total');

        let ingresos = 0;
        if (ingresosData) {
            ingresos = ingresosData.reduce((sum, item) => sum + Number(item.total), 0);
        }

        document.getElementById('totalUsuarios').textContent = usuarios || 0;
        document.getElementById('totalProductos').textContent = productos || 0;
        document.getElementById('totalCompras').textContent = compras || 0;
        document.getElementById('totalIngresos').textContent = `C$ ${ingresos.toLocaleString()}`;

    } catch (error) {
        console.error('Error cargando estadísticas:', error);
    }
}

// ============================
// 3. CARGAR HISTORIAL DE COMPRAS (CORREGIDO)
// ============================
async function cargarCompras() {
    try {
        const { data, error } = await supabase
            .from('compras')
            .select(`
                cantidad,
                precio,
                fecha,
                usuarios (nombre),
                productos (nombre)
            `)
            .order('fecha', { ascending: false });

        if (error) throw error;

        const tbody = document.getElementById('listaCompras');
        tbody.innerHTML = '';

        data.forEach(compra => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${compra.usuarios?.nombre || 'Anónimo'}</td>
                <td>${compra.productos?.nombre || 'Producto eliminado'}</td>
                <td>${compra.cantidad}</td>
                <td>C$ ${Number(compra.precio).toFixed(2)}</td>
                <td>${new Date(compra.fecha).toLocaleDateString()}</td>
            `;
            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error('Error cargando compras:', error);
    }
}

// ============================
// 4. CARGAR SUGERENCIAS
// ============================
async function cargarSugerencias() {
    try {
        const { data, error } = await supabase
            .from('sugerencias')
            .select('*')
            .order('fecha', { ascending: false });

        if (error) throw error;

        const tbody = document.getElementById('listaSugerencias');
        tbody.innerHTML = '';

        data.forEach(sugerencia => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${sugerencia.nombre}</td>
                <td>${sugerencia.correo}</td>
                <td>${sugerencia.mensaje}</td>
                <td>${new Date(sugerencia.fecha).toLocaleDateString()}</td>
            `;
            tbody.appendChild(tr);
        });

    } catch (error) {
        console.error('Error cargando sugerencias:', error);
    }
}

// ============================
// 5. CARGAR PRODUCTOS
// ============================
async function cargarProductos() {
    try {
        const { data, error } = await supabase
            .from('productos')
            .select('*')
            .order('id', { ascending: false });

        if (error) throw error;

        const container = document.getElementById('listaProductos');
        container.innerHTML = '';

        data.forEach(producto => {
            const div = document.createElement('div');
            div.className = 'producto-card';
            div.innerHTML = `
                <img src="${producto.imagen || 'img/default.png'}" alt="${producto.nombre}" width="100">
                <h3>${producto.nombre}</h3>
                <p>Precio: C$ ${Number(producto.precio).toFixed(2)}</p>
                <p>Stock: ${producto.stock}</p>
                <button onclick="eliminarProducto(${producto.id})">🗑️ Eliminar</button>
            `;
            container.appendChild(div);
        });

    } catch (error) {
        console.error('Error cargando productos:', error);
    }
}

// ============================
// 6. AGREGAR PRODUCTO
// ============================
document.getElementById('formProducto').addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombreProducto').value;
    const precio = parseFloat(document.getElementById('precioProducto').value);
    const imagen = document.getElementById('imagenProducto').value;
    const stock = parseInt(document.getElementById('stockProducto').value);

    try {
        const { data, error } = await supabase
            .from('productos')
            .insert([{ nombre, precio, imagen, stock }]);

        if (error) throw error;

        alert('✅ Producto agregado correctamente');
        document.getElementById('formProducto').reset();
        cargarProductos();
        cargarEstadisticas();

    } catch (error) {
        alert('❌ Error al agregar producto: ' + error.message);
        console.error(error);
    }
});

// ============================
// 7. ELIMINAR PRODUCTO
// ============================
async function eliminarProducto(id) {
    if (!confirm('¿Seguro que deseas eliminar este producto?')) return;

    try {
        const { error } = await supabase
            .from('productos')
            .delete()
            .eq('id', id);

        if (error) throw error;

        alert('✅ Producto eliminado');
        cargarProductos();
        cargarEstadisticas();

    } catch (error) {
        alert('❌ Error al eliminar: ' + error.message);
        console.error(error);
    }
}

// ============================
// 8. INICIALIZAR
// ============================
document.addEventListener('DOMContentLoaded', () => {
    cargarEstadisticas();
    cargarCompras();
    cargarSugerencias();
    cargarProductos();
});