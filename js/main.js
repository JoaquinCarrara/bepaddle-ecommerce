let carrito = [];
const tbody = document.querySelector('.tbody');
const nodoContenedorCards = document.querySelector(".cardContainer");
const formulario = document.querySelector("#formulario");
const btnBuscar = document.querySelector("#btnBuscar");

function init() {
    mostrarProductos(productos);
    getLocalStorage();
    mostrarLogin();


    nodoContenedorCards.addEventListener('click', addToCarritoItem);
}


function mostrarProductos(arrayProductos) {
    let articulo = "";

    if (arrayProductos.length === 0) {
        nodoContenedorCards.innerHTML = `<h3 class="w-100 text-center mt-5">Producto no encontrado</h3>`;
        return;
    }

    arrayProductos.forEach((element) => {
        const sinStock = element.stock === 0;
        const disabledAttr = sinStock ? 'disabled' : '';
        const btnClass = sinStock ? 'btn-secondary' : 'btn-primary button';
        const btnText = sinStock ? 'Agotado' : 'Añadir a carrito';

        articulo += `<div class="col d-flex justify-content-center mb-4">
        <div class="estiloCard card shadow mb-1 rounded bg-dark" style="width: 19rem;">
            <h5 class="card-title pt-2 text-center text-light ">${element.nombre}</h5>
            <img src="${element.img}" class="card-img-top imgCard" alt="Imagen de ${element.nombre}">
            <div class="card-body">
                <p class="card-text text-white-50 description">${element.descripcion}</p>
                <h5 class="text-light ">$ <span class="precio">${element.precio}</span></h5>
                <div class="d-grid gap-2">
                    <button class="btn ${btnClass} btn-comprar" ${disabledAttr}>${btnText}</button>
                </div>
            </div>
        </div>
    </div>`;
    });

    nodoContenedorCards.innerHTML = articulo;
}

function addToCarritoItem(e) {
    if (e.target.classList.contains('button')) {
        const button = e.target;
        const item = button.closest('.card');
        const itemTitle = item.querySelector('.card-title').textContent;
        const itemPrice = item.querySelector('.precio').textContent;
        const itemImg = item.querySelector('.imgCard').src;

        const newItem = {
            title: itemTitle,
            precio: itemPrice,
            img: itemImg,
            cantidad: 1
        };

        addItemCarrito(newItem);
    }
}

function addItemCarrito(newItem) {
    cartelAgregarAlCarrito();

    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].title.trim() === newItem.title.trim()) {
            carrito[i].cantidad++;
            renderCarrito();
            return null;
        }
    }

    carrito.push(newItem);
    renderCarrito();
}

function renderCarrito() {
    tbody.innerHTML = '';

    if (carrito.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">Tu carrito está vacío. ¡Buscá tu paleta ideal!</td></tr>`;
        carritoTotal();
        return;
    }

    carrito.forEach((item) => {
        const tr = document.createElement('tr');
        tr.classList.add('itemCarrito');
        const content = `<th scope="row">1</th>
        <td class="table__productos">
        <img src="${item.img}" style="width: 50px; border-radius: 5px;" alt="${item.title}">
            <h6 class="title ms-2 d-inline">${item.title}</h6>
        </td>
        <td class="table__precio">
            <p>$ ${item.precio}</p>
        </td>
        <td class="table__cantidad">
            <input type="number" class="inputElemento" min="1" value="${item.cantidad}">
            <button class="delete btn btn-danger">X</button>
        </td>`;

        tr.innerHTML = content;
        tbody.append(tr);

        tr.querySelector(".delete").addEventListener('click', removeItemCart);
        tr.querySelector(".inputElemento").addEventListener('change', sumaCantidadPrecio);
    });

    carritoTotal();
}

function carritoTotal() {
    let total = 0;
    const itemCartTotal = document.querySelector('.itemCartTotal');

    carrito.forEach((item) => {
        const precioLimpio = Number(item.precio.replace(/[^0-9.-]+/g, ""));
        total += precioLimpio * item.cantidad;
    });

    const totalFormateado = total.toLocaleString('es-AR', { minimumFractionDigits: 2 });

    itemCartTotal.innerHTML = `Total: $${totalFormateado}`;
    addLocalStorage();
}

function removeItemCart(e) {
    const botonEliminar = e.target;
    const tr = botonEliminar.closest(".itemCarrito");
    const title = tr.querySelector('.title').textContent;

    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].title.trim() === title.trim()) {
            carrito.splice(i, 1);
        }
    }

    tr.remove();
    carritoTotal();
}

function sumaCantidadPrecio(e) {
    const sumaInput = e.target;
    const tr = sumaInput.closest(".itemCarrito");
    const title = tr.querySelector('.title').textContent;

    carrito.forEach((item) => {
        if (item.title.trim() === title.trim()) {
            sumaInput.value < 1 ? (sumaInput.value = 1) : sumaInput.value;
            item.cantidad = sumaInput.value;
            carritoTotal();
        }
    });
}

function addLocalStorage() {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

function getLocalStorage() {
    const storage = JSON.parse(localStorage.getItem('carrito'));
    if (storage) {
        carrito = storage;
        renderCarrito();
    }
}

function cartelAgregarAlCarrito() {
    Toastify({
        text: "Articulo agregado al carrito",
        duration: 3000,
        gravity: 'top',
        position: 'right',
        style: {
            background: "darkolivegreen",
            borderRadius: "10px"
        }
    }).showToast();
}

/* --------------------------------- LOGIN ---------------------------------------- */
function mostrarLogin() {
    let user = JSON.parse(sessionStorage.getItem("currentUser"));

    if (user) {
        const nombreHeader = document.querySelector(".containerHeader");
        nombreHeader.innerHTML = `
        <div class="d-flex justify-content-between">
            <div class="d-flex">
                <a href="./index.html"><img class="img-fluid imgHead" src="./img/bepaddlehead.png" alt="Logo"></a>
            </div>
            <div class="d-flex align-items-center flex-column justify-content-center" style="margin-right:15px">
                <div class="usuarioHeader">
                    <span class="text-uppercase" style="font-weight:bold">${user.nombre} ${user.apellido}</span>
                </div>
                <button id="logoutBtn" onclick="logout()" class="button btn btn-danger mt-1">
                    <strong>Cerrar Sesión</strong>
                </button>
            </div>
        </div>`;
    }
}

function logout() {
    sessionStorage.removeItem("currentUser");
    window.location.href = "index.html";
}

/* ------------------------------------------- BARRA DE BUSQUEDA ---------------------------------------*/
const filtrar = () => {
    const textoIngresado = formulario.value.toLowerCase();

    const productosFiltrados = productos.filter(producto =>
        producto.nombre.toLowerCase().includes(textoIngresado)
    );

    mostrarProductos(productosFiltrados);
}

btnBuscar.addEventListener('click', filtrar);
formulario.addEventListener('keyup', filtrar);