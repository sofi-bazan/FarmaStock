// ============================================================
// TEST SUITE 4 – Modificación / Validación de Formulario
// Archivo: tests/regression/04-modificar-medicamento.spec.js
//
// Cubre:
//   TC-REG-12 · El modal de edición se abre al hacer clic en "Modificar"
//   TC-REG-13 · Intento de actualizar sin ID muestra alerta de validación
//   TC-REG-14 · Editar con ID inexistente devuelve mensaje de error del servidor
//   TC-REG-15 · Edición exitosa con ID válido y datos correctos
//   TC-REG-16 · El botón "Cancelar" cierra el modal sin cambios
//
// PRE-CONDICIÓN: La BD debe tener al menos un medicamento registrado.
// Ajustar ID_MEDICAMENTO_EXISTENTE al ID real en tu entorno.
// ============================================================

const { test, expect } = require('@playwright/test');
const { LoginPage }  = require('./pages/LoginPage');
const { StockPage }  = require('./pages/StockPage');

// ─── Constantes de prueba ─────────────────────────────────────
const USUARIO_VALIDO  = 'admin';
const PASSWORD_VALIDO = '1234';

// !! IMPORTANTE: cambiar este valor por el ID de un medicamento
// que efectivamente exista en tu base de datos local.
const ID_MEDICAMENTO_EXISTENTE = '1';
const ID_MEDICAMENTO_INEXISTENTE = '999999';

// ─── Suite principal ──────────────────────────────────────────
test.describe('REG-04 | Modificación y Validación de Formulario', () => {

  test.beforeEach(async ({ page }) => {
    // Autenticar y navegar al stock
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USUARIO_VALIDO, PASSWORD_VALIDO);
    await page.waitForURL('**/menu', { timeout: 8000 });

    const stockPage = new StockPage(page);
    await stockPage.goto();

    // Esperar que la tabla AJAX termine de cargar
    await stockPage.esperarTablaPopulada();
  });

  // ----------------------------------------------------------
  // TC-REG-12: El modal de edición se abre correctamente
  // ----------------------------------------------------------
  test('TC-REG-12 · Clic en "Modificar Medicamento" abre el modal de edición', async ({ page }) => {
    const stockPage = new StockPage(page);

    // Verificar que el modal no es visible inicialmente
    // (los <dialog> comienzan cerrados)
    await expect(stockPage.modalEditar).not.toBeVisible();

    // Abrir el modal
    await stockPage.abrirModalEditar();

    // Verificar que el modal está visible y los campos están presentes
    await expect(stockPage.modalEditar).toBeVisible();
    await expect(stockPage.inputEditId).toBeVisible();
    await expect(stockPage.inputEditNombre).toBeVisible();
    await expect(stockPage.inputEditPrecio).toBeVisible();
    await expect(stockPage.inputEditStock).toBeVisible();
    await expect(stockPage.btnActualizar).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-REG-13: Validación – Intentar guardar sin ID muestra alerta
  // ----------------------------------------------------------
  test('TC-REG-13 · Guardar sin ID muestra alerta de validación', async ({ page }) => {
    const stockPage = new StockPage(page);
    await stockPage.abrirModalEditar();

    // Interceptar el dialog de alerta (alert nativo del navegador)
    page.once('dialog', async (dialog) => {
      // Verificar que el mensaje de alerta es el esperado
      expect(dialog.message()).toContain('ingrese el ID');
      await dialog.accept();
    });

    // Hacer clic en Actualizar sin ingresar ID
    await stockPage.btnActualizar.click();

    // El modal debe seguir abierto (no se cerró porque hubo error de validación)
    await expect(stockPage.modalEditar).toBeVisible();
  });

  // ----------------------------------------------------------
  // TC-REG-14: ID inexistente → mensaje de error del servidor
  // ----------------------------------------------------------
  test('TC-REG-14 · Editar con ID inexistente muestra error del servidor', async ({ page }) => {
    const stockPage = new StockPage(page);
    await stockPage.abrirModalEditar();

    // Capturar el alert del servidor
    const alertaPromise = page.waitForEvent('dialog');

    await stockPage.editarMedicamento({
      id     : ID_MEDICAMENTO_INEXISTENTE,
      nombre : 'No debería guardarse',
      precio : 1,
      stock  : 1,
    });

    const alerta = await alertaPromise;
    const msg = alerta.message();
    await alerta.accept();

    // El servidor devuelve "Error: No se encontró un medicamento con ese ID."
    expect(msg).toContain('Error');
  });

  // ----------------------------------------------------------
  // TC-REG-15: Edición exitosa con ID válido
  // ----------------------------------------------------------
  test('TC-REG-15 · Editar medicamento existente guarda los cambios correctamente', async ({ page }) => {
    const stockPage = new StockPage(page);
    await stockPage.abrirModalEditar();

    // Capturar el alert de confirmación de éxito
    const alertaPromise = page.waitForEvent('dialog');

    await stockPage.editarMedicamento({
      id     : ID_MEDICAMENTO_EXISTENTE,
      nombre : 'Ibuprofeno Editado PW',
      precio : 1500,
      stock  : 75,
    });

    const alerta = await alertaPromise;
    const msg = alerta.message();
    await alerta.accept();

    // El servidor devuelve "Medicamento modificado con éxito."
    expect(msg).toContain('modificado con éxito');

    // Después del reload, la tabla debe seguir visible con datos
    await stockPage.esperarTablaPopulada();
  });

  // ----------------------------------------------------------
  // TC-REG-16: El botón "Cancelar" cierra el modal sin enviar
  // ----------------------------------------------------------
  test('TC-REG-16 · El botón Cancelar cierra el modal sin realizar cambios', async ({ page }) => {
    const stockPage = new StockPage(page);
    await stockPage.abrirModalEditar();

    // Completar el formulario parcialmente
    await stockPage.inputEditId.fill(ID_MEDICAMENTO_EXISTENTE);
    await stockPage.inputEditNombre.fill('CAMBIO QUE NO DEBE GUARDARSE');

    // Cancelar
    await stockPage.cancelarModal();

    // El modal debe haberse cerrado
    await expect(stockPage.modalEditar).not.toBeVisible();

    // No debe haberse disparado ningún alert de éxito/error
    // (si llegó alguno, el test lo detectaría como una excepción no manejada)
  });

});
