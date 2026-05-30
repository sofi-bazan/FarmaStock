// ============================================================
// TEST SUITE 1 – Login / Autenticación de Usuarios
// Archivo: tests/regression/01-login.spec.js
//
// Cubre:
//   TC-REG-01 · Login exitoso con credenciales válidas
//   TC-REG-02 · Mensaje de error con credenciales incorrectas
//   TC-REG-03 · Mensaje de error al intentar ingresar sin datos
//   TC-REG-04 · La URL no cambia tras un intento fallido
// ============================================================

const { test, expect } = require('@playwright/test');
const { LoginPage }    = require('./pages/LoginPage');

// ─── Constantes de prueba ───────────────────────────────────
// Ajustá estas credenciales a las que tenés en tu BD local.
const USUARIO_VALIDO   = 'admin';
const PASSWORD_VALIDO  = '1234';
const USUARIO_INVALIDO = 'intruso_test';
const PASSWORD_INVALIDO = 'wrongpass999';

// ─── Suite principal ─────────────────────────────────────────
test.describe('REG-01 | Login / Autenticación de Usuarios', () => {

  // Antes de cada test: navegar al login y verificar que cargó.
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await expect(page).toHaveTitle('FARMASTOCK');
  });

  // ----------------------------------------------------------
  // TC-REG-01: Login exitoso
  // ----------------------------------------------------------
  test('TC-REG-01 · Login exitoso redirige a /menu', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Verificar que el logo esté presente antes de actuar
    await expect(loginPage.logoTitulo).toHaveText('FARMASTOCK');

    // Acción: completar formulario y loguear
    await loginPage.login(USUARIO_VALIDO, PASSWORD_VALIDO);

    // Aserción: debe redirigir al menú
    await page.waitForURL('**/menu', { timeout: 8000 });
    await expect(page).toHaveURL(/\/menu$/);
    await expect(page.locator('body')).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-REG-02: Credenciales incorrectas
  // ----------------------------------------------------------
  test('TC-REG-02 · Credenciales incorrectas muestran mensaje de error', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login(USUARIO_INVALIDO, PASSWORD_INVALIDO);

    // El backend devuelve el mensaje y el JS lo escribe en #incorrecto
    await expect(loginPage.mensajeError).toHaveText(
      'Los datos ingresados no coinciden',
      { timeout: 8000 }
    );

    // El usuario debe permanecer en la pantalla de login
    await expect(page).toHaveURL('/');
  });

  // ----------------------------------------------------------
  // TC-REG-03: Campos vacíos (validación client-side)
  // ----------------------------------------------------------
  test('TC-REG-03 · Clic en Ingresar sin datos muestra aviso de campos vacíos', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // No se completa ningún campo
    await loginPage.clickIngresarSinDatos();

    // La validación JS ocurre síncronamente, sin llamada al servidor
    await expect(loginPage.mensajeError).toHaveText(
      '¡Debe ingresar el usuario y la contraseña!'
    );

    await expect(page).toHaveURL('/');
  });

  // ----------------------------------------------------------
  // TC-REG-04: La URL no cambia en un intento fallido
  // ----------------------------------------------------------
  test('TC-REG-04 · La URL permanece en "/" después de un login fallido', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login(USUARIO_INVALIDO, PASSWORD_INVALIDO);

    // Esperar el mensaje de error para asegurar que la respuesta llegó
    await expect(loginPage.mensajeError).toBeVisible({ timeout: 8000 });

    // La ruta no debe haber cambiado
    await expect(page).not.toHaveURL(/\/menu/);
    await expect(page).toHaveURL('/');
  });

});
