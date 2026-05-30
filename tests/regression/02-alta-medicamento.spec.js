// ============================================================
// TEST SUITE 2 – Alta de Medicamento (Entidad Principal)
// Archivo: tests/regression/02-alta-medicamento.spec.js
//
// Cubre:
//   TC-REG-05 · Alta exitosa de un medicamento con todos los campos
//   TC-REG-06 · La página de registro carga sus elementos correctamente
//   TC-REG-07 · El botón "Volver" regresa al menú sin guardar
// ============================================================

const { test, expect } = require('@playwright/test');
const { LoginPage }      = require('./pages/LoginPage');
const { RegistroMedPage } = require('./pages/RegistroMedPage');

// ─── Credenciales (ajustar a tu BD) ──────────────────────────
const USUARIO_VALIDO  = 'admin';
const PASSWORD_VALIDO = '1234';

// ─── Datos del medicamento de prueba ─────────────────────────
// Usamos un código de barras aleatorio para evitar colisiones
// entre ejecuciones sucesivas (el backend incrementa stock si ya existe).
const COD_BARRAS_TEST = `999999999${Date.now().toString().slice(-6)}`;

const MED_TEST = {
  nombre      : 'Ibuprofeno Test Playwright',
  precio      : 1250,
  cantidad    : 50,
  stockMin    : 10,
  fechaVen    : '2027-12-31',
  lote        : '2025-01-15',
  categoria   : 'Analgesico',
  proveedor   : 'Proveedor Demo SA',
  laboratorio : 'Lab Playwright',
  codBarras   : COD_BARRAS_TEST,
};

// ─── Suite principal ─────────────────────────────────────────
test.describe('REG-02 | Alta de Medicamento', () => {

  // Autenticar antes de cada test para tener sesión activa.
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USUARIO_VALIDO, PASSWORD_VALIDO);
    await page.waitForURL('**/menu', { timeout: 8000 });
  });

  // ----------------------------------------------------------
  // TC-REG-05: Alta exitosa
  // ----------------------------------------------------------
  test('TC-REG-05 · Alta exitosa de medicamento nuevo', async ({ page }) => {
  const regPage = new RegistroMedPage(page);

  await regPage.goto();
  await expect(page).toHaveTitle('Registro Medicamentos');

  await regPage.completarFormulario(MED_TEST);
  await regPage.cargar();

  await expect(regPage.divCambio).toContainText('MEDICAMENTO AGREGADO CORRECTAMENTE', {
    timeout: 8000,
  });
});

  // ----------------------------------------------------------
  // TC-REG-06: Verificación de elementos del formulario
  // ----------------------------------------------------------
  test('TC-REG-06 · El formulario de registro tiene todos los campos requeridos', async ({ page }) => {
    const regPage = new RegistroMedPage(page);
    await regPage.goto();

    // Verificar que los campos clave están presentes y son interactivos
    await expect(regPage.inputNombre).toBeVisible();
    await expect(regPage.inputPrecio).toBeVisible();
    await expect(regPage.inputCantidad).toBeVisible();
    await expect(regPage.inputStockMin).toBeVisible();
    await expect(regPage.inputFechaVen).toBeVisible();
    await expect(regPage.inputLote).toBeVisible();
    await expect(regPage.inputCategoria).toBeVisible();
    await expect(regPage.inputProveedor).toBeVisible();
    await expect(regPage.inputLaboratorio).toBeVisible();
    await expect(regPage.inputCodBarras).toBeVisible();

    // Verificar que el botón FDA está presente
    await expect(regPage.btnBuscarFDA).toBeVisible();

    // Verificar que el botón "Cargar" está habilitado
    await expect(regPage.btnCargar).toBeEnabled();
  });

  // ----------------------------------------------------------
  // TC-REG-07: Botón "Volver" cancela sin guardar
  // ----------------------------------------------------------
  test('TC-REG-07 · El botón Volver navega al menú sin enviar el formulario', async ({ page }) => {
    const regPage = new RegistroMedPage(page);
    await regPage.goto();

    // Completar parcialmente el formulario
    await regPage.inputNombre.fill('Medicamento Cancelado');
    await regPage.inputPrecio.fill('999');

    // Hacer clic en Volver
    await regPage.btnVolver.click();

    // Debe redirigir al menú
    await page.waitForURL('**/menu', { timeout: 8000 });
    await expect(page).toHaveURL(/\/menu$/);
  });

});
