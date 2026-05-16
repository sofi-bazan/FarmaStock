function logueo(){
    var nombre = document.getElementById("user").value;
    var clave = document.getElementById("passwd").value;

    if(nombre.length <= 0 || clave.length <= 0){
        document.getElementById('incorrecto').innerHTML = "¡Debe ingresar el usuario y la contraseña!"
        return
    }	

    listaDatos = {"ajax_nombre": nombre, "ajax_clave": clave}
    $.ajax({
            type: 'POST',
            url: '/login',
            data: JSON.stringify(listaDatos),
            headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
            },
            success: function (response) {
                if(response.mensaje_devuelto == 'OK'){
                    window.location.replace("/menu")
                }else{
                    document.getElementById('incorrecto').innerHTML = response.mensaje_devuelto
                }
            },
            error: function (response) {
                alert("HUBO UN ERROR");
            }
        });
}

function crearUsuario(){
    $.ajax({
            type: 'POST',
            url: '/crearUsuario',
            data: JSON.stringify({}),
            headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
            },
            success: function (response) {
                window.location.replace("/crearUsuario")
            }
        });
}

function verificarUsuario() {
    var usuario = document.getElementById("newUser").value
    var clave = document.getElementById("newPasswd").value
    var confClave = document.getElementById("confirmPasswd").value
    datosNuevos = {"ajax_newUser" : usuario, "ajax_newPasswd" : clave, "ajax_confPasswd" : confClave}
    $.ajax({
            type: 'POST',
            url: '/verificarDatos',
            data: JSON.stringify(datosNuevos),
            headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
            },
            success: function (response) {
                if(response.mensaje_devuelto == 'OK'){
                    document.getElementById('cambio').innerHTML = '<h2>USUARIO CREADO CORRECTAMENTE</h2>\n<p>¡Listo ya podes acceder desde el login con tu nuevo usuario!</p>'
                    setTimeout(() => {window.location.replace("/")}, 2000)
                }else{
                    document.getElementById('incorrecto').innerHTML = response.mensaje_devuelto
                }
            },
            error: function (response) {
                alert("HUBO UN ERROR");
            }
        });
}

function borrar(){
    document.getElementById('incorrecto').innerHTML = ''
    document.getElementById("newUser").value = ''
    document.getElementById("newPasswd").value = ''
    document.getElementById("confirmPasswd").value = ''
}

function volver(){
    window.location.replace("/menu")
}

function volverLogin(){
    window.location.replace("/")
}

function formatDate(dateString) {
    const [day, month, year] = dateString.split('-');
    return `${day}/${month}/${year}`;
}

function stock() {
    window.location.replace("/stock")  
}

function eliminarMedicamento() {
    document.getElementById('delete-id').value = "";
    document.getElementById('modalEliminar').showModal();
}

function confirmarEliminacion() {
    const idEliminar = document.getElementById('delete-id').value;

    if (!idEliminar) {
        alert("Por favor, ingrese un ID válido.");
        return;
    }

    if (confirm(`¿Está seguro de que desea eliminar el medicamento con ID ${idEliminar}? Esta acción no se puede deshacer.`)) {
        $.ajax({
            type: 'POST',
            url: '/eliminarMedicamento',
            data: JSON.stringify({ 'ajax_id': idEliminar }),
            contentType: 'application/json',
            success: function(response) {
                if (response.mensaje_devuelto === 'OK') {
                    alert("Medicamento eliminado con éxito.");
                    window.location.reload();
                } else {
                    alert(response.mensaje_devuelto);
                }
            },
            error: function() {
                alert("Error de conexión con el servidor.");
            }
        });
    }
}

function editarMedicamento() {
    document.getElementById('formEditar').reset();
    document.getElementById('modalEditar').showModal();
}

function enviarEdicion() {
    const idBusqueda = document.getElementById('edit-id-busqueda').value;
    
    if (!idBusqueda) {
        alert("Por favor, ingrese el ID del medicamento que desea modificar.");
        return;
    }

    const datos = {
        ajax_id: idBusqueda,
        ajax_nombre: document.getElementById('edit-nombre').value,
        ajax_precio: document.getElementById('edit-precio').value,
        ajax_stock: document.getElementById('edit-stock').value
    };

    $.ajax({
        type: 'POST',
        url: '/actualizarMedicamento',
        data: JSON.stringify(datos),
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        success: function(response) {
            if(response.mensaje_devuelto === 'OK') {
                alert("Medicamento modificado con éxito.");
                window.location.reload();
            } else {
                alert(response.mensaje_devuelto);
            }
        },
        error: function() {
            alert("Error al procesar la actualización.");
        }
    });
}

function cargarTablaStock() {
    $.ajax({
        type: 'GET',
        url: '/mostrarStock',
        success: function (response) {
            if (response.medicamentos) {
                const tbody = document.querySelector('#tablaMedicamentos tbody');
                tbody.innerHTML = ''; // Limpia la tabla antes de cargar
                
                response.medicamentos.forEach(medicamento => {
                    agregarMedicamentoATabla(medicamento);
                });
            }
        },
        error: function () {
            console.error("Error al cargar los datos de la DB");
        }
    });
}

function agregarMedicamentoATabla(medicamento) {

    const tbody = document.querySelector('#tablaMedicamentos tbody');

    const nuevaFila = document.createElement('tr');

    const idCell = document.createElement('td');
    idCell.textContent = medicamento.id_medicamento;
    nuevaFila.appendChild(idCell);

    const nombreCell = document.createElement('td');
    nombreCell.textContent = medicamento.nombre;
    nuevaFila.appendChild(nombreCell);

    const precioCell = document.createElement('td');
    precioCell.textContent = `$${medicamento.precio.toFixed(2)}`;
    nuevaFila.appendChild(precioCell);

    const stockActualCell = document.createElement('td');
    stockActualCell.textContent = medicamento.stock_actual;
    nuevaFila.appendChild(stockActualCell);

    const stockMinimoCell = document.createElement('td');
    stockMinimoCell.textContent = medicamento.stock_minimo;
    nuevaFila.appendChild(stockMinimoCell);

    const vencimientoCell = document.createElement('td');
    if (medicamento.fecha_vencimiento) {
        const fecha = new Date(medicamento.fecha_vencimiento);
        vencimientoCell.textContent = fecha.toLocaleDateString('es-AR');
    } else {
        vencimientoCell.textContent = '';
    }
    nuevaFila.appendChild(vencimientoCell);

    const loteCell = document.createElement('td');
    if (medicamento.lote) {
        const fecha = new Date(medicamento.lote);
        loteCell.textContent = fecha.toLocaleDateString('es-AR');
    } else {
        loteCell.textContent = '';
    }
    nuevaFila.appendChild(loteCell);

    const categoriaCell = document.createElement('td');
    categoriaCell.textContent = medicamento.categoria;
    nuevaFila.appendChild(categoriaCell);

    const proveedorCell = document.createElement('td');
    proveedorCell.textContent = medicamento.proveedor;
    nuevaFila.appendChild(proveedorCell);

    const codBarrasCell = document.createElement('td');
    codBarrasCell.textContent = medicamento.cod_barras;
    nuevaFila.appendChild(codBarrasCell);

    const laboratorioCell = document.createElement('td');
    laboratorioCell.textContent = medicamento.laboratorio;
    nuevaFila.appendChild(laboratorioCell);

    const estadoCell = document.createElement('td');
    let estadoTexto = medicamento.estado.toLowerCase();

    if (estadoTexto === 'vencido') {
        estadoCell.innerHTML = `❌ <span style="color: red; font-weight: bold;">Vencido</span>`;
    } else if (estadoTexto === 'stock bajo') {
        estadoCell.innerHTML = `⚠️ <span style="color: #e67e22; font-weight: bold;">Stock Bajo</span>`; 
    } else if (estadoTexto === 'próximo a vencer') {
        estadoCell.innerHTML = `⏳ <span style="color: #f1c40f;">Próximo a Vencer</span>`;
    } else {
        estadoCell.innerHTML = `<span style="color: green;">Óptimo</span>`;
    }
    nuevaFila.appendChild(estadoCell);

    tbody.appendChild(nuevaFila);
    console.log(`Medicamento "${medicamento.nombre}" añadido a la tabla.`);
}

function cargarPaginaValTotal() {
    window.location.replace("/paginaValorTotal")  
}   

function valTotalMed() {
    $.ajax({
        type: 'GET',
        url: '/calcularTotal',
        success: function (response) {
            console.log("Respuesta recibida:", response);

            let tablaHTML = "";
            response.detalles.forEach(item => {
                tablaHTML += `<tr>
                    <td>${item.nombre}</td>
                    <td>${item.cantidad}</td>
                    <td>$${item.precio_unitario}</td>
                    <td>$${item.subtotal}</td>
                </tr>`;
            });

            $('#cuerpo-tabla-total').html(tablaHTML);
            $('#monto-total').text(response.total_general);

            $('#contenedor-tabla').show(); 
        },
        error: function (error) {
            console.error("Error en la petición AJAX:", error);
            alert("No se pudo cargar el total. Revisa la consola (F12)");
        }
    });
}

function regMed() {
    window.location.replace("/regMedTemp")
}

function cargarDatosMed() {
    datosMed = {'ajax_nombreMed':document.getElementById("nombreMed").value,
        'ajax_precioMed':document.getElementById("precioMed").value,
        'ajax_cantidadMed':document.getElementById("cantidadMed").value,
        'ajax_stockMinMed':document.getElementById("stockMinMed").value,
        'ajax_fechaVenMed':document.getElementById("fechaVenMed").value,
        'ajax_loteMed':document.getElementById("loteMed").value,
        'ajax_catMed':document.getElementById("catMed").value,
        'ajax_provMed':document.getElementById("provMed").value,
        'ajax_labMed':document.getElementById("labMed").value,
        'ajax_codBarMed':document.getElementById("codBarMed").value
    }
    $.ajax({
            type: 'POST',
            url: '/registrarMedicamento',
            data: JSON.stringify(datosMed),
            headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
            },
            success: function (response) {
                if(response.mensaje_devuelto == 'OK'){
                    document.getElementById('cambio').innerHTML = '<h2>MEDICAMENTO AGREGADO CORRECTAMENTE</h2>\n<p>Te redireccionaremos al menú nuevamente...</p>'
                    setTimeout(() => {window.location.replace("/menu")}, 2000)
                }else{
                    document.getElementById('incorrecto').innerHTML = response.mensaje_devuelto
                }
            },
            error: function (response) {
                alert("HUBO UN ERROR");
            }
        });
}

function logout() {
    alert("Cerrando Sesión...")
    setTimeout(() => {window.location.replace("/")}, 1000)
}

function buscarEnFDA() {
    var nombreGenerico = openfda.generic_name ? openfda.generic_name[0] : nombre;
    var advertenciaRaw = resultado.warnings ? resultado.warnings[0].substring(0, 200) + '...' : 'Sin advertencias registradas.';

    Promise.all([
        traducir(nombreGenerico),
        traducir(advertenciaRaw)
    ]).then(function(traducciones) {
        document.getElementById('fda-nombre-generico').innerHTML = '<strong>Nombre genérico:</strong> ' + traducciones[0];
        document.getElementById('fda-advertencia').innerHTML = '<strong>Advertencia:</strong> ' + traducciones[1];
        document.getElementById('fda-resultado').style.display = 'block';
    });

    if (!nombre) {
        alert('Primero escribí el nombre del medicamento.');
        return;
    }

    var url = 'https://api.fda.gov/drug/label.json?search=openfda.generic_name:"' 
              + encodeURIComponent(nombre) + '"&limit=1';

    fetch(url)
        .then(function(response) {
            if (!response.ok) throw new Error('No encontrado');
            return response.json();
        })
        .then(function(data) {
            var resultado = data.results[0];
            var openfda   = resultado.openfda || {};

            // Autocompletar campos
            // Laboratorio: tomamos el primer fabricante si existe
            if (openfda.manufacturer_name && openfda.manufacturer_name[0]) {
                document.getElementById('labMed').value = openfda.manufacturer_name[0];
            }

            // Categoría: usamos el product_type o substance_name como referencia
            if (openfda.product_type && openfda.product_type[0]) {
                document.getElementById('catMed').value = openfda.product_type[0];
            }

            // Mostrar panel informativo
            var nombreGenerico = openfda.generic_name ? openfda.generic_name[0] : nombre;
            var advertencia    = resultado.warnings ? resultado.warnings[0].substring(0, 200) + '...' : 'Sin advertencias registradas.';

            document.getElementById('fda-nombre-generico').innerHTML = 
                '<strong>Nombre genérico:</strong> ' + nombreGenerico;
            document.getElementById('fda-advertencia').innerHTML = 
                '<strong>Advertencia:</strong> ' + advertencia;

            document.getElementById('fda-resultado').style.display = 'block';
        })
        .catch(function() {
            // Si la API no encuentra el medicamento mostramos el error
            document.getElementById('fda-error').style.display = 'block';
        });
}

function traducir(texto) {
    var url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=es&dt=t&q=' 
              + encodeURIComponent(texto);
    return fetch(url)
        .then(r => r.json())
        .then(data => data[0].map(i => i[0]).join(''))
        .catch(() => texto);
}