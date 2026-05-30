// ============================================================
// PAGE OBJECT: RegistroMedPage.js
// Encapsula selectores y acciones del formulario de alta
// de medicamentos (/regMedTemp).
// ============================================================
class RegistroMedPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // --- Selectores del formulario ---
    // El campo de nombre puede tener id="nombreMedicamento" (visible en el HTML)
    // pero functions.js también referencia "nombreMed". Usamos el que está en el HTML.
    // Si el alta sigue fallando, verificá el id real con F12 > Inspector en tu app.
    this.inputNombre      = page.locator('#nombreMedicamento');
    this.inputPrecio      = page.locator('#precioMed');
    this.inputCantidad    = page.locator('#cantidadMed');
    this.inputStockMin    = page.locator('#stockMinMed');
    this.inputFechaVen    = page.locator('#fechaVenMed');
    this.inputLote        = page.locator('#loteMed');
    this.inputCategoria   = page.locator('#catMed');
    this.inputProveedor   = page.locator('#provMed');
    this.inputLaboratorio = page.locator('#labMed');
    this.inputCodBarras   = page.locator('#codBarMed');

    this.btnBuscarFDA     = page.locator('button:has-text("Buscar en FDA")');
    this.btnCargar        = page.locator('button:has-text("Cargar")');
    this.btnVolver        = page.locator('button:has-text("Volver")');

    // Panel de resultados / error FDA
    this.panelFDAResultado = page.locator('#fda-resultado');
    this.panelFDAError     = page.locator('#fda-error');
    this.fdaNombreGenerico = page.locator('#fda-nombre-generico');
    this.fdaAdvertencia    = page.locator('#fda-advertencia');

    // Mensaje de resultado del formulario
    this.mensajeResultado  = page.locator('#incorrecto');
    // Div que reemplaza el form cuando el alta es exitosa
    this.divCambio         = page.locator('#cambio');
  }

  /** Navega directamente a la página de registro. */
  async goto() {
    await this.page.goto('/regMedTemp');
  }

  /**
   * Completa todos los campos del formulario con los datos provistos.
   * @param {{ nombre, precio, cantidad, stockMin, fechaVen, lote, categoria, proveedor, laboratorio, codBarras }} datos
   */
  async completarFormulario(datos) {
    await this.inputNombre.fill(datos.nombre);
    await this.inputPrecio.fill(String(datos.precio));
    await this.inputCantidad.fill(String(datos.cantidad));
    await this.inputStockMin.fill(String(datos.stockMin));
    await this.inputFechaVen.fill(datos.fechaVen);
    await this.inputLote.fill(datos.lote);
    await this.inputCategoria.fill(datos.categoria);
    await this.inputProveedor.fill(datos.proveedor);
    await this.inputLaboratorio.fill(datos.laboratorio);
    await this.inputCodBarras.fill(String(datos.codBarras));
  }

  /** Hace clic en "Cargar" para enviar el formulario. */
  async cargar() {
    await this.btnCargar.click();
  }
}

module.exports = { RegistroMedPage };
