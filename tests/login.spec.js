const { test, expect } = require('@playwright/test');

const USUARIO_VALIDO   = 'admin';      // <-- reemplazá con tu usuario real
const PASSWORD_VALIDO  = '1234';       // <-- reemplazá con tu contraseña real
const USUARIO_INVALIDO = 'usuario_falso';
const PASSWORD_INVALIDO = 'clave_incorrecta';

test.describe('Flujo de Login - FarmaStock', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('FARMASTOCK');
  });

  // TEST 1: Campos vacíos
  test('TC-01: Debe mostrar error si los campos están vacíos', async ({ page }) => {

    await expect(page.locator('h1.logo')).toHaveText('FARMASTOCK');

    await page.click('button:has-text("Ingresar")');

    const mensajeError = page.locator('#incorrecto');
    
    await expect(mensajeError).toHaveText('¡Debe ingresar el usuario y la contraseña!');

    await expect(page).toHaveURL('/');
  });

  // TEST 2: Credenciales inválidas
  test('TC-02: Debe mostrar error con credenciales incorrectas', async ({ page }) => {

    await page.fill('#user', USUARIO_INVALIDO);

    await page.fill('#passwd', PASSWORD_INVALIDO);

    await page.click('button:has-text("Ingresar")');

    const mensajeError = page.locator('#incorrecto');

    await expect(mensajeError).toHaveText(
      'Los datos ingresados no coinciden',
      { timeout: 8000 } // espera hasta 8 segundos
    );
    
    await expect(page).toHaveURL('/');
  });

  // TEST 3: Credenciales válidas
  test('TC-03: Debe redirigir al menú con credenciales correctas', async ({ page }) => {

    await page.fill('#user', USUARIO_VALIDO);

    await page.fill('#passwd', PASSWORD_VALIDO);

    await page.click('button:has-text("Ingresar")');

    await page.waitForURL('**/menu', { timeout: 8000 });

    await expect(page).toHaveURL(/.*\/menu/);

    await expect(page.locator('body')).toBeVisible();
  });

  // TEST 4 : Verificar que el botón "Crear Usuario"
  test('TC-04: El botón "Crear Usuario" debe navegar a /crearUsuario', async ({ page }) => {

    await page.click('button:has-text("Crear Usuario")');

    await page.waitForURL('**/crearUsuario', { timeout: 8000 });
    await expect(page).toHaveURL(/.*\/crearUsuario/);
  });

});
