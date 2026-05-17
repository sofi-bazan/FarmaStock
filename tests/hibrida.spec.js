// =============================================================
// FarmaStock - Actividad 2: Dimensión 3 — Prueba Híbrida
// Archivo: tests/hibrida.spec.js
//
// QUÉ ES UNA PRUEBA HÍBRIDA:
// Combina las dos dimensiones anteriores: primero usamos la API
// para PREPARAR EL ESTADO del sistema (crear datos de prueba),
// y luego abrimos el navegador para VERIFICAR que esos datos
// se reflejan correctamente en la interfaz de usuario.
//
// ¿Por qué es útil? Porque es mucho más rápido y confiable
// crear datos via API que hacerlo llenando formularios en el
// navegador. Si necesitamos un usuario para el test, lo
// creamos en 1 petición HTTP en vez de navegar, tipear,
// hacer clic, esperar redirecciones, etc.
//
// ESCENARIO: Crear usuario por API → verificar login en UI
// 1. Creamos un usuario nuevo directamente via /verificarDatos
// 2. Abrimos el navegador en la pantalla de login
// 3. Ingresamos las credenciales del usuario que creamos
// 4. Verificamos que el login fue exitoso y llegamos al menú
//
// CÓMO CORRER:
//   npx playwright test tests/hibrida.spec.js
// =============================================================

const { test, expect, request } = require('@playwright/test');

const BASE_URL = 'http://localhost:5000';

test.describe('Prueba Híbrida — Crear usuario via API y verificar login en UI', () => {

  // -----------------------------------------------------------
  // TEST 1: Flujo completo híbrido
  //
  // Paso 1 (API): Creamos el usuario via petición HTTP
  // Paso 2 (UI):  Abrimos el navegador y hacemos login
  // Paso 3 (UI):  Verificamos que llegamos al menú
  // -----------------------------------------------------------
  test('HIBRIDA-01: Usuario creado via API puede loguearse desde la UI', async ({ page, request }) => {

    // =========================================================
    // FASE 1: PREPARACIÓN VIA API
    // Creamos el usuario directamente con una petición HTTP.
    // Generamos un nombre único con timestamp para no chocar
    // con usuarios que ya existan en la base de datos.
    // =========================================================
    const usuarioTest = `test_hibrido_${Date.now()}`;
    const claveTest = 'clave_test_123';

    // Llamamos al endpoint de registro de usuarios
    const respuestaApi = await request.post(`${BASE_URL}/verificarDatos`, {
      data: {
        ajax_newUser: usuarioTest,
        ajax_newPasswd: claveTest,
        ajax_confPasswd: claveTest
      }
    });

    // Verificamos que la creación fue exitosa antes de continuar
    // Si esto falla, no tiene sentido probar el login
    const bodyApi = await respuestaApi.json();
    expect(bodyApi.mensaje_devuelto).toBe('OK');

    // =========================================================
    // FASE 2: VERIFICACIÓN VIA UI
    // Ahora que el usuario existe en la base de datos,
    // probamos que puede loguearse desde la pantalla de login.
    // =========================================================

    // Navegamos a la pantalla de login
    await page.goto('/');

    // Completamos el formulario con el usuario que creamos via API
    await page.fill('#user', usuarioTest);
    await page.fill('#passwd', claveTest);

    // Hacemos clic en "Ingresar"
    await page.click('button:has-text("Ingresar")');

    // Esperamos la redirección al menú
    await page.waitForURL('**/menu', { timeout: 8000 });

    // Verificamos que llegamos al menú correctamente
    await expect(page).toHaveURL(/.*\/menu/);

    // Verificamos que la página del menú cargó con contenido visible
    await expect(page.locator('body')).toBeVisible();
  });


  // -----------------------------------------------------------
  // TEST 2: Usuario creado via API con contraseñas distintas
  // no se crea (validación del backend)
  //
  // Acá también es híbrido: usamos la API para intentar crear
  // un usuario con contraseñas que no coinciden, y luego
  // verificamos que ese usuario NO puede loguearse en la UI.
  // -----------------------------------------------------------
  test('HIBRIDA-02: Usuario con contraseñas distintas no se crea y no puede loguearse', async ({ page, request }) => {

    // =========================================================
    // FASE 1: Intentar crear usuario con contraseñas distintas
    // =========================================================
    const usuarioTest = `test_invalido_${Date.now()}`;

    const respuestaApi = await request.post(`${BASE_URL}/verificarDatos`, {
      data: {
        ajax_newUser: usuarioTest,
        ajax_newPasswd: 'clave_a',
        ajax_confPasswd: 'clave_b'   // distinta a la anterior
      }
    });

    const bodyApi = await respuestaApi.json();

    // El servidor debería rechazar la creación
    expect(bodyApi.mensaje_devuelto).toBe('Las contraseñas tienen que ser iguales.');

    // =========================================================
    // FASE 2: Verificar en la UI que ese usuario no existe
    // Intentamos loguearnos con él — debería fallar
    // =========================================================
    await page.goto('/');
    await page.fill('#user', usuarioTest);
    await page.fill('#passwd', 'clave_a');
    await page.click('button:has-text("Ingresar")');

    // Verificamos que el error aparece en pantalla
    const mensajeError = page.locator('#incorrecto');
    await expect(mensajeError).toHaveText(
      'Los datos ingresados no coinciden',
      { timeout: 8000 }
    );

    // Verificamos que NO hubo redirección al menú
    await expect(page).toHaveURL('/');
  });

});
