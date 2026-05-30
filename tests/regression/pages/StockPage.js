// ============================================================
// PAGE OBJECT: StockPage.js
// Encapsula selectores y acciones de la pantalla de stock
// (/stock), incluyendo el modal de edición de medicamentos.
// ============================================================
class StockPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Tabla principal
    this.tablaBody        = page.locator('#tablaMedicamentos tbody');
    this.btnModificar     = page.locator('button:has-text("Modificar Medicamento")');
    this.btnEliminar      = page.locator('button:has-text("Eliminar Medicamento")');
    this.btnVolver        = page.locator('button:has-text("Volver")');

    // Modal de edición
    this.modalEditar      = page.locator('#modalEditar');
    this.inputEditId      = page.locator('#edit-id-busqueda');
    this.inputEditNombre  = page.locator('#edit-nombre');
    this.inputEditPrecio  = page.locator('#edit-precio');
    this.inputEditStock   = page.locator('#edit-stock');
    this.btnActualizar    = page.locator('#modalEditar button:has-text("Actualizar")');
    this.btnCancelarModal = page.locator('#modalEditar button:has-text("Cancelar")');
  }

  /** Navega a la página de consulta de stock. */
  async goto() {
    await this.page.goto('/stock');
  }

  /** Abre el modal de edición haciendo clic en "Modificar Medicamento". */
  async abrirModalEditar() {
    await this.btnModificar.click();
    await this.modalEditar.waitFor({ state: 'visible' });
  }

  /**
   * Completa el modal de edición y envía.
   * @param {{ id: string|number, nombre?: string, precio?: string|number, stock?: string|number }} datos
   */
  async editarMedicamento(datos) {
    await this.inputEditId.fill(String(datos.id));
    if (datos.nombre !== undefined) await this.inputEditNombre.fill(datos.nombre);
    if (datos.precio !== undefined) await this.inputEditPrecio.fill(String(datos.precio));
    if (datos.stock  !== undefined) await this.inputEditStock.fill(String(datos.stock));
    await this.btnActualizar.click();
  }

  /** Cierra el modal sin guardar cambios. */
  async cancelarModal() {
    await this.btnCancelarModal.click();
  }

  /**
   * Espera a que la tabla de medicamentos tenga al menos una fila.
   * Util para verificar que cargarTablaStock() terminó.
   */
  async esperarTablaPopulada() {
    await this.tablaBody.locator('tr').first().waitFor({ state: 'visible', timeout: 10000 });
  }
}

module.exports = { StockPage };
