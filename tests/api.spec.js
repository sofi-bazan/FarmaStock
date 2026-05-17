// =============================================================
// FarmaStock - Actividad 2: Dimensión 1 — Prueba de API pura
// Archivo: tests/api.spec.js
//
// QUÉ HACE ESTE ARCHIVO:
// En vez de abrir el navegador y hacer clic como un usuario,
// acá le pegamos directamente al servidor Flask con peticiones
// HTTP. Es como usar Postman pero automatizado en código.
// Esto verifica que el BACKEND responda correctamente,
// independientemente de cómo se vea la pantalla.
//
// CÓMO CORRER:
//   npx playwright test tests/api.spec.js
// =============================================================

const { test, expect, request } = require('@playwright/test');

// URL base del servidor Flask
const BASE_URL = 'http://localhost:5000';

test.describe('Prueba de API — Endpoint /login de FarmaStock', () => {

  // -----------------------------------------------------------
  // TEST 1: Login exitoso via API
  // Mandamos una petición POST a /login con credenciales válidas
  // y verificamos que el servidor responda con "OK".
  // Esto prueba el backend sin tocar el navegador.
  // -----------------------------------------------------------
  test('API-01: Login exitoso devuelve mensaje OK', async ({ request }) => {

    // Hacemos una petición POST al endpoint /login de Flask
    // exactamente como lo haría el código JavaScript del frontend
    const response = await request.post(`${BASE_URL}/login`, {
      data: {
        ajax_nombre: 'admin', 
        ajax_clave: '1234'
      }
    });

    // Verificamos que el servidor respondió con código HTTP 200 (OK)
    expect(response.ok()).toBeTruthy();

    // Leemos el JSON que devolvió el servidor
    const body = await response.json();

    // Verificamos que el mensaje sea exactamente "OK"
    // Esto es lo que el JS del frontend espera para redirigir al menú
    expect(body.mensaje_devuelto).toBe('OK');
  });


  // -----------------------------------------------------------
  // TEST 2: Login fallido via API
  // Mandamos credenciales incorrectas y verificamos que el
  // servidor devuelva el mensaje de error correcto.
  // -----------------------------------------------------------
  test('API-02: Login con credenciales incorrectas devuelve mensaje de error', async ({ request }) => {

    const response = await request.post(`${BASE_URL}/login`, {
      data: {
        ajax_nombre: 'usuario_inexistente',
        ajax_clave: 'clave_incorrecta'
      }
    });

    // El servidor sigue respondiendo 200, pero con un mensaje de error
    // (Flask devuelve 200 con el mensaje en el JSON, no un 401)
    expect(response.ok()).toBeTruthy();

    const body = await response.json();

    // Verificamos que el mensaje sea el error esperado
    expect(body.mensaje_devuelto).toBe('Los datos ingresados no coinciden');
  });


  // -----------------------------------------------------------
  // TEST 3: Crear usuario via API y verificar respuesta
  // Usamos el endpoint /verificarDatos que es el que procesa
  // el formulario de registro de usuarios.
  // -----------------------------------------------------------
  test('API-03: Crear usuario nuevo via API devuelve OK', async ({ request }) => {

    // Generamos un nombre de usuario único para este test
    // usando la fecha actual, para no chocar con usuarios existentes
    const usuarioTest = `test_${Date.now()}`;

    const response = await request.post(`${BASE_URL}/verificarDatos`, {
      data: {
        ajax_newUser: usuarioTest,
        ajax_newPasswd: 'clave123',
        ajax_confPasswd: 'clave123'
      }
    });

    expect(response.ok()).toBeTruthy();

    const body = await response.json();

    // Si se creó correctamente, el servidor devuelve "OK"
    expect(body.mensaje_devuelto).toBe('OK');
  });


  // -----------------------------------------------------------
  // TEST 4: Crear usuario duplicado via API
  // Verificamos que el servidor rechace un usuario que ya existe.
  // -----------------------------------------------------------
  test('API-04: Crear usuario duplicado devuelve mensaje de error', async ({ request }) => {

    // Primero creamos un usuario
    const usuarioTest = `duplicado_${Date.now()}`;
    await request.post(`${BASE_URL}/verificarDatos`, {
      data: {
        ajax_newUser: usuarioTest,
        ajax_newPasswd: 'clave123',
        ajax_confPasswd: 'clave123'
      }
    });

    // Ahora intentamos crear el mismo usuario de nuevo
    const response = await request.post(`${BASE_URL}/verificarDatos`, {
      data: {
        ajax_newUser: usuarioTest,
        ajax_newPasswd: 'clave123',
        ajax_confPasswd: 'clave123'
      }
    });

    const body = await response.json();

    // El servidor debería decir que el usuario ya existe
    expect(body.mensaje_devuelto).toBe('El usuario ingresado ya existe.');
  });

});
