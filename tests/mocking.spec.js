// =============================================================
// FarmaStock - Actividad 2: Dimensión 2 — Prueba con Mocking
// Archivo: tests/mocking.spec.js
//
// QUÉ ES EL MOCKING Y POR QUÉ LO USAMOS:
// Mockear significa "fingir" una respuesta de red. En vez de
// que el código llame a la API real de OpenFDA, Playwright
// intercepta esa llamada y devuelve lo que nosotros le decimos.
//
// ¿Para qué sirve? Para probar situaciones que no podemos
// controlar en el mundo real: que la API esté caída, que
// devuelva un error 500, o que devuelva datos vacíos.
// Sin mocking, no podríamos probar cómo reacciona nuestra
// UI ante esas situaciones sin esperar a que realmente fallen.
//
// HERRAMIENTA: page.route() de Playwright
// Esta función intercepta todas las peticiones de red que
// coincidan con un patrón de URL, y nos permite responder
// con lo que queramos.
//
// CÓMO CORRER:
//   npx playwright test tests/mocking.spec.js
// =============================================================

const { test, expect } = require('@playwright/test');

test.describe('Prueba con Mocking — API OpenFDA en FarmaStock', () => {

test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.fill('#user', 'admin');
    await page.fill('#passwd', '1234');
    await page.click('button:has-text("Ingresar")');
    await page.waitForURL('**/menu');

    // La función regMed() redirige a /regMedTemp
    await page.goto('/regMedTemp');
    await page.waitForSelector('#nombreMedicamento', { timeout: 8000 });
});


  // -----------------------------------------------------------
  // TEST 1: Simular error 500 de OpenFDA
  //
  // ¿Qué pasa si OpenFDA tiene un problema interno?
  // Este test intercepta la llamada a la API y devuelve un
  // error 500 (error interno del servidor), verificando que
  // nuestra UI muestre el panel rojo de error correctamente
  // y no se rompa ni congele.
  // -----------------------------------------------------------
  test('MOCK-01: Error 500 de OpenFDA muestra panel de error en la UI', async ({ page }) => {

    // Interceptamos CUALQUIER petición a la URL de OpenFDA
    // El ** al principio significa "cualquier dominio/protocolo"
    await page.route('**/api.fda.gov/**', async route => {
      // En vez de dejar que llegue a la API real,
      // respondemos nosotros con un error 500
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });

    // Ahora el usuario escribe un medicamento y busca
    await page.fill('#nombreMedicamento', 'ibuprofen');
    await page.click('button:has-text("Buscar en FDA")');

    // Verificamos que el panel de error rojo aparece
    const panelError = page.locator('#fda-error');
    await expect(panelError).toBeVisible({ timeout: 5000 });

    // Verificamos que el panel azul de resultados NO aparece
    const panelResultado = page.locator('#fda-resultado');
    await expect(panelResultado).toBeHidden();

    // Verificamos que los campos NO se completaron automáticamente
    // (porque hubo error, no debería haber datos)
    await expect(page.locator('#labMed')).toHaveValue('');
    await expect(page.locator('#catMed')).toHaveValue('');
  });


  // -----------------------------------------------------------
  // TEST 2: Simular respuesta vacía de OpenFDA
  //
  // ¿Qué pasa si la API responde 200 pero sin resultados?
  // (búsqueda de un medicamento que no existe en la DB de FDA)
  // Esto es diferente al error 500: la API funciona, pero
  // no encontró nada. El manejo debe ser el mismo: panel rojo.
  // -----------------------------------------------------------
  test('MOCK-02: Respuesta vacía de OpenFDA muestra panel de error', async ({ page }) => {

    // Interceptamos la llamada y respondemos con una lista vacía
    // Esto simula que la API respondió correctamente pero no
    // encontró ningún medicamento con ese nombre
    await page.route('**/api.fda.gov/**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ results: [] })  // lista vacía = sin resultados
      });
    });

    await page.fill('#nombreMedicamento', 'medicamentoInventado123');
    await page.click('button:has-text("Buscar en FDA")');

    // Igual que antes: debe mostrar el panel de error
    const panelError = page.locator('#fda-error');
    await expect(panelError).toBeVisible({ timeout: 5000 });
  });


  // -----------------------------------------------------------
  // TEST 3: Simular respuesta exitosa controlada de OpenFDA
  //
  // Acá mockeamos una respuesta EXITOSA con datos que nosotros
  // controlamos. Así podemos verificar que el autocomplete
  // funciona correctamente con datos predecibles, sin depender
  // de lo que la API real devuelva (que podría cambiar).
  // -----------------------------------------------------------
  test('MOCK-03: Respuesta exitosa mockeada autocompleta los campos correctamente', async ({ page }) => {

    // Creamos una respuesta falsa pero válida con datos que
    // nosotros elegimos, para verificar el autocomplete
    const respuestaFalsa = {
      results: [
        {
          openfda: {
            generic_name: ['IBUPROFEN'],
            manufacturer_name: ['Pfizer Consumer Healthcare'],
            product_type: ['HUMAN OTC DRUG']
          },
          warnings: ['Allergy alert: may cause severe reaction.']
        }
      ]
    };

    await page.route('**/api.fda.gov/**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(respuestaFalsa)
      });
    });

    await page.fill('#nombreMedicamento', 'ibuprofen');
    await page.click('button:has-text("Buscar en FDA")');

    // Verificamos que el panel azul de resultados apareció
    const panelResultado = page.locator('#fda-resultado');
    await expect(panelResultado).toBeVisible({ timeout: 5000 });

    // Verificamos que los campos se completaron con los datos del mock
    await expect(page.locator('#labMed')).toHaveValue('Pfizer Consumer Healthcare');
    await expect(page.locator('#catMed')).toHaveValue('HUMAN OTC DRUG');

    // Verificamos que el nombre genérico se muestra en el panel
    await expect(page.locator('#fda-nombre-generico')).toContainText('IBUPROFEN');
  });

});
