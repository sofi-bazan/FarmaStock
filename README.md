# 💊 FarmaStock — Sistema de Gestión de Stock para Farmacias

Sistema web de gestión de inventario farmacéutico desarrollado como proyecto integrador de la materia **Metodología y Testing** — Instituto Tecnológico Universitario, Universidad Nacional de Cuyo.

---

## 👥 Integrantes

- Bazán, Sofía
- Carrillo, Milagros
- Méndez, Julián

---

## 📋 Descripción

FarmaStock es una aplicación web que permite a una farmacia gestionar su stock de medicamentos de forma eficiente. El sistema automatiza el registro de productos, controla vencimientos y cantidades mínimas, y centraliza la información en una base de datos relacional. Incluye autenticación de usuarios, operaciones CRUD completas sobre medicamentos, cálculo del valor total del inventario e integración con la API pública de la FDA para autocompletar datos al registrar medicamentos.

---

## 🛠️ Tecnologías Utilizadas

El backend está construido con **Python 3** usando el framework **Flask**, y se conecta a una base de datos **MySQL** a través de **SQLAlchemy** como ORM. El frontend usa **HTML**, **CSS** y **JavaScript** con **jQuery** para las llamadas AJAX. Las pruebas automatizadas están implementadas con **Playwright** sobre **Node.js**. La API externa integrada es **OpenFDA** (api.fda.gov), de acceso libre y sin clave.

---

## 📁 Estructura del Proyecto

```
FarmaStock/
├── server.py                  # Servidor Flask principal con todas las rutas
├── clases/
│   ├── Medicamento.py         # Modelo de la entidad Medicamento
│   └── Usuario.py             # Modelo de la entidad Usuario
├── templates/                 # Páginas HTML renderizadas por Flask
│   ├── login.html
│   ├── menu.html
│   ├── registroMedicamentos.html
│   ├── consultarStock.html
│   ├── modificarMed.html
│   ├── totalMedicamentos.html
│   └── usuarioNuevo.html
├── static/
│   ├── css/styles.css         # Estilos del sistema
│   └── js/functions.js        # Lógica del frontend (AJAX, FDA, validaciones)
├── tests/
│   ├── login.spec.js          # Pruebas de UI del flujo de login
│   ├── api.spec.js            # Pruebas de API directa al backend
│   ├── mocking.spec.js        # Pruebas con mocking de OpenFDA
│   ├── hibrida.spec.js        # Pruebas híbridas API + UI
│   └── regression/            # Suite de regresión automatizada
│       ├── 01-login.spec.js
│       ├── 02-alta-medicamento.spec.js
│       ├── 03-api-fda.spec.js
│       ├── 04-modificar-medicamento.spec.js
│       └── pages/             # Page Objects reutilizables
├── playwright.config.js       # Configuración de Playwright
└── package.json               # Dependencias Node.js
```

---

## ⚙️ Instalación y Ejecución

### Requisitos previos

Antes de comenzar, asegurate de tener instalado Python 3, pip, Node.js, y XAMPP (o cualquier servidor MySQL).

### 1. Clonar el repositorio

```bash
git clone https://github.com/sofi-bazan/FarmaStock.git
cd FarmaStock
```

### 2. Instalar dependencias de Python

```bash
pip install flask flask-sqlalchemy pymysql
```

### 3. Configurar la base de datos

Iniciá MySQL desde XAMPP y creá una base de datos llamada `farmastock`. No es necesario crear tablas manualmente: Flask las genera automáticamente al iniciar el servidor por primera vez.

```sql
CREATE DATABASE farmastock;
```

Si tu usuario MySQL tiene contraseña, abrí `server.py` y modificá esta línea con tus credenciales:

```python
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://root:TU_CONTRASEÑA@localhost/farmastock'
```

### 4. Iniciar el servidor

```bash
python server.py
```

El sistema estará disponible en `http://localhost:5000`.

### 5. Crear el primer usuario

Desde la pantalla de login, hacé clic en **"Crear Usuario"** y registrá tus credenciales. Luego podés iniciar sesión normalmente.

---

## 🧪 Ejecutar las Pruebas Automatizadas

Con el servidor Flask corriendo en una terminal, abrí otra terminal y ejecutá:

```bash
# Instalar dependencias de Playwright (primera vez)
npm install
npx playwright install

# Correr todos los tests
npx playwright test

# Correr solo la suite de regresión
npx playwright test tests/regression/

# Ver el reporte HTML
npx playwright show-report
```

---

## ✅ Funcionalidades Implementadas

El sistema cuenta con autenticación completa (registro e inicio de sesión con validación de credenciales), gestión de medicamentos con operaciones de alta, consulta, modificación y eliminación, visualización del stock con estado de cada producto (óptimo, stock bajo, próximo a vencer, vencido), cálculo del valor total del inventario, integración con la API de OpenFDA para autocompletar datos al registrar medicamentos, y una suite completa de pruebas automatizadas con Playwright.
