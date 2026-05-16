// playwright.config.js
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  // Carpeta donde van a estar los tests
  testDir: './tests',
  
  // Si un test falla, ¿reintentarlo? No, para que sea más rápido
  retries: 0,
  
  // Generar reporte HTML automáticamente
  reporter: 'html',
  
  use: {
    // URL base de tu app Flask (asegurate de que esté corriendo)
    baseURL: 'http://localhost:5000',
    
    // Mostrar el navegador mientras corre (ponelo en true para ver qué pasa)
    headless: false,
    
    // Tiempo máximo de espera por acción (en milisegundos)
    actionTimeout: 10000,
    
    // Guardar capturas si algo falla
    screenshot: 'only-on-failure',
  },
});