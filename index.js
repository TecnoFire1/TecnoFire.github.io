// ============================
// 1. MOSTRAR USUARIO LOGUEADO
// ============================
function mostrarUsuario() {
    const zona = document.getElementById('zonaUsuario');
    const nombre = localStorage.getItem('usuario_nombre');
    const usuarioId = localStorage.getItem('usuario_id');

    if (usuarioId && nombre) {
        zona.innerHTML = `
            <span>👋 Hola, ${nombre}</span>
            <a href="historial.html">📋 Mis compras</a>
            <a href="#" onclick="cerrarSesion()">Cerrar sesión</a>
        `;
    } else {
        zona.innerHTML = `
            <a href="login.html">Login</a>
            <a href="registro.html">Registro</a>
        `;
    }
}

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
// 3. CARGAR PRODUCTOS DESDE SUPABASE
// ============================
async function cargarProductos() {
    try {
        const { data, error } = await supabase
            .from('productos')
            .select('*')
            .order('id', { ascending: true });

        if (error) throw error;

        const container = document.getElementById('listaProductos');
        container.innerHTML = '';

        data.forEach(producto => {
            const div = document.createElement('div');
            div.className = 'producto';
            
            const stock = producto.stock || 0;
            const boton = stock > 0 

                ? `<button onclick='agregarAlCarrito(${JSON.stringify(producto).replace(/'/g, "&#39;")})'>Agregar al carrito 🛒</button>`
                : `<button disabled>❌ Producto agotado</button>`;

            div.innerHTML = `
                <img src="${producto.imagen || 'img/default.png'}" alt="${producto.nombre}">
                <h3>${producto.nombre}</h3>
                <p>C$ ${Number(producto.precio).toLocaleString()}</p>
                <p>📦 Disponible: ${stock} unidades</p>
                ${boton}
            `;
            container.appendChild(div);
        });

    } catch (error) {
        console.error('Error cargando productos:', error);
        document.getElementById('listaProductos').innerHTML = 
            '<p style="color:red;">❌ Error al cargar productos</p>';
    }
}

// ============================
// 4. AGREGAR AL CARRITO (localStorage)
// ============================
function agregarAlCarrito(producto) {
    // Obtener carrito actual
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

    // Verificar si el producto ya está en el carrito
    const index = carrito.findIndex(item => item.id === producto.id);

    if (index !== -1) {
        // Si ya existe, aumentar cantidad
        carrito[index].cantidad += 1;
    } else {
        // Si no existe, agregar con cantidad 1
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            cantidad: 1,
            stock: producto.stock
        });
    }

    // Guardar en localStorage
    localStorage.setItem('carrito', JSON.stringify(carrito));

    alert(`✅ ${producto.nombre} agregado al carrito);
    console.log('Carrito actual:', carrito`);
}

// ============================
// 5. BUSCADOR EN TIEMPO REAL
// ============================
document.getElementById('buscador').addEventListener('input', function(e) {
    const termino = e.target.value.toLowerCase();
    const productos = document.querySelectorAll('.producto');

    productos.forEach(producto => {
        const nombre = producto.querySelector('h3').textContent.toLowerCase();
        if (nombre.includes(termino)) {
            producto.style.display = 'block';
        } else {
            producto.style.display = 'none';
        }
    });
});

// ============================
// 6. INICIALIZAR
// ============================
document.addEventListener('DOMContentLoaded', () => {
    mostrarUsuario();
    cargarProductos();
});