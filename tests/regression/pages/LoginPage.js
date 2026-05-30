// ============================================================
// PAGE OBJECT: LoginPage.js
// Encapsula todos los selectores y acciones de la página de Login.
// ============================================================
class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // --- Selectores ---
    this.inputUsuario  = page.locator('#user');
    this.inputPassword = page.locator('#passwd');
    this.btnIngresar   = page.locator('button:has-text("Ingresar")');
    this.btnCrearUsuario = page.locator('button:has-text("Crear Usuario")');
    this.mensajeError  = page.locator('#incorrecto');
    this.logoTitulo    = page.locator('h1.logo');
  }

  /** Navega a la raíz (página de login). */
  async goto() {
    await this.page.goto('/');
  }

  /**
   * Rellena usuario y contraseña, luego hace clic en "Ingresar".
   * @param {string} usuario
   * @param {string} password
   */
  async login(usuario, password) {
    await this.inputUsuario.fill(usuario);
    await this.inputPassword.fill(password);
    await this.btnIngresar.click();
  }

  /** Hace clic en "Ingresar" sin completar los campos. */
  async clickIngresarSinDatos() {
    await this.btnIngresar.click();
  }
}

module.exports = { LoginPage };
