// ============================================================
// TEST SUITE 3 – Consulta a API Externa (OpenFDA)
// Archivo: tests/regression/03-api-fda.spec.js
//
// Cubre:
//   TC-REG-08 · Búsqueda exitosa en FDA renderiza panel de resultados
//   TC-REG-09 · El panel de resultados contiene nombre genérico y advertencia
//   TC-REG-10 · Búsqueda con medicamento inexistente muestra panel de error
//   TC-REG-11 · Laboratorio y categoría se auto-completan con datos de FDA
//
// NOTA TÉCNICA: Estos tests realizan llamadas reales a api.fda.gov.
// Requieren conexión a internet activa. Se aumenta el timeout
// al doble del estándar para tolerar latencia de red.
// ============================================================

const { test, expect } = require('@playwright/test');
const { LoginPage }       = require('./pages/LoginPage');
const { RegistroMedPage } = require('./pages/RegistroMedPage');

// ─── Credenciales ────────────────────────────────────────────
const USUARIO_VALIDO  = 'admin';
const PASSWORD_VALIDO = '1234';

// Medicamento conocido en FDA (nombre en inglés, en minúsculas)
const MED_CONOCIDO    = 'ibuprofen';
// Nombre que no existe en la base de FDA
const MED_INEXISTENTE = 'zzz_medicamento_falso_playwright_xyz';

// ─── Suite principal ─────────────────────────────────────────
test.describe('REG-03 | Consulta a API Externa (OpenFDA)', () => {

  test.beforeEach(async ({ page }) => {
    // 1. Login
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USUARIO_VALIDO, PASSWORD_VALIDO);
    await page.waitForURL('**/menu', { timeout: 8000 });

    // 2. Ir a registro de medicamentos
    const regPage = new RegistroMedPage(page);
    await regPage.goto();
    await expect(page).toHaveTitle('Registro Medicamentos');
  });

  // ----------------------------------------------------------
  // TC-REG-08: Búsqueda exitosa muestra el panel de resultados
  // ----------------------------------------------------------
  test('TC-REG-08 · Buscar en FDA con nombre válido muestra panel de resultados', async ({ page }) => {
    const regPage = new RegistroMedPage(page);

    // Escribir el nombre y lanzar búsqueda
    await regPage.inputNombre.fill(MED_CONOCIDO);
    await regPage.btnBuscarFDA.click();

    // El panel de error debe estar oculto
    await expect(regPage.panelFDAError).toBeHidden();

    // El panel de resultado debe aparecer (puede demorar por API + traducción)
    await expect(regPage.panelFDAResultado).toBeVisible({ timeout: 20000 });
  });

  // ----------------------------------------------------------
  // TC-REG-09: El panel contiene nombre genérico y advertencia
  // ----------------------------------------------------------
  test('TC-REG-09 · El panel FDA muestra nombre genérico y campo de advertencia', async ({ page }) => {
    const regPage = new RegistroMedPage(page);

    await regPage.inputNombre.fill(MED_CONOCIDO);
    await regPage.btnBuscarFDA.click();

    // Esperar a que el panel sea visible
    await expect(regPage.panelFDAResultado).toBeVisible({ timeout: 20000 });

    // Verificar que los elementos internos tienen contenido (no están vacíos)
    const textoNombreGen = await regPage.fdaNombreGenerico.textContent();
    expect(textoNombreGen).toBeTruthy();
    expect(textoNombreGen.length).toBeGreaterThan(5);

    const textoAdvertencia = await regPage.fdaAdvertencia.textContent();
    expect(textoAdvertencia).toBeTruthy();
    expect(textoAdvertencia.length).toBeGreaterThan(5);
  });

  // ----------------------------------------------------------
  // TC-REG-10: Medicamento inexistente muestra panel de error
  // ----------------------------------------------------------
  test('TC-REG-10 · Buscar medicamento inexistente en FDA muestra panel de error', async ({ page }) => {
    const regPage = new RegistroMedPage(page);

    await regPage.inputNombre.fill(MED_INEXISTENTE);
    await regPage.btnBuscarFDA.click();

    // El panel de resultado debe permanecer oculto
    await expect(regPage.panelFDAResultado).toBeHidden({ timeout: 15000 });

    // El panel de error debe aparecer
    await expect(regPage.panelFDAError).toBeVisible({ timeout: 15000 });
    await expect(regPage.panelFDAError).toContainText('No se encontró información en FDA');
  });

  // ----------------------------------------------------------
  // TC-REG-11: Auto-completado de campos laboratorio y categoría
  // ----------------------------------------------------------
  test('TC-REG-11 · FDA auto-completa los campos Laboratorio y Categoría', async ({ page }) => {
    const regPage = new RegistroMedPage(page);

    await regPage.inputNombre.fill(MED_CONOCIDO);
    await regPage.btnBuscarFDA.click();

    // Esperar a que los datos aparezcan
    await expect(regPage.panelFDAResultado).toBeVisible({ timeout: 20000 });

    // Al menos uno de los dos campos debe haberse completado automáticamente.
    // La API de FDA no siempre devuelve ambos, así que validamos con OR.
    const valLab = await regPage.inputLaboratorio.inputValue();
    const valCat = await regPage.inputCategoria.inputValue();

    const algoCargado = valLab.length > 0 || valCat.length > 0;
    expect(algoCargado).toBeTruthy();
  });

});
