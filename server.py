from flask import Flask, request, render_template, jsonify, session, redirect, url_for
from datetime import datetime, date
from flask_sqlalchemy import SQLAlchemy
from clases.Medicamento import Medicamento
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask('__name__')
app.secret_key = os.getenv("SECRET_KEY")

app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv("DATABASE_URL")
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

class Medicamento(db.Model):
    id_medicamento = db.Column(db.Integer, primary_key=True, autoincrement=True)
    nombre = db.Column(db.String(100), nullable=False)
    precio = db.Column(db.Float, nullable=False)
    stock_minimo = db.Column(db.Integer, default=0)
    stock_actual = db.Column(db.Integer, default=0)
    fecha_vencimiento = db.Column(db.Date, nullable=False)
    lote = db.Column(db.Date, nullable=False)
    categoria = db.Column(db.String(100), nullable=False)
    proveedor = db.Column(db.String(100), nullable=False)
    cod_barras = db.Column(db.Integer, nullable=False)
    laboratorio = db.Column(db.String(100), nullable=False)
    estado = db.Column(db.String(100), nullable=False)

    def __repr__(self):
        return f'<Producto {self.nombre}>'
    
class Usuario(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(100), nullable=False)
    password = db.Column(db.String(100), nullable=False)
    fecha_registro = db.Column(db.Date, nullable=False, default=date.today)

    def __repr__(self):
        return f'<Usuario {self.nombre}>'

def verficarEstado(stock_actual, stock_minimo, fecha_vencimiento):
    hoy = date.today()
    dias_para_vencer = (fecha_vencimiento - hoy).days

    if dias_para_vencer < 0:
        return "Vencido"
    if stock_actual <= stock_minimo:
        return "Stock Bajo"
    if dias_para_vencer <= 30:
        return "Próximo a Vencer"
    
    return "Óptimo"

@app.route('/')
def template():
    return render_template('login.html')

@app.route("/login", methods=['GET', 'POST'])
def login():
    datos = request.get_json()
    nombre_usuario = datos['ajax_nombre'].lower()
    clave = datos['ajax_clave']

    usuario = Usuario.query.filter_by(nombre=nombre_usuario, password=clave).first()
    
    if usuario:
        session['usuario'] = usuario.nombre
        return jsonify({"mensaje_devuelto": "OK"})
    else:
        return jsonify({"mensaje_devuelto": "Los datos ingresados no coinciden"})

@app.route("/crearUsuario", methods=['GET', 'POST'])
def templateUsuario():
    return render_template('usuarioNuevo.html')

@app.route("/verificarDatos", methods=['GET', 'POST'])
def verificarDatos():
    datos = request.get_json()
    nuevo_usuario = datos['ajax_newUser'].lower()
    nueva_clave = datos['ajax_newPasswd']
    confirm_clave = datos['ajax_confPasswd']

    if Usuario.query.filter_by(nombre=nuevo_usuario).first():
        return jsonify({"mensaje_devuelto": "El usuario ingresado ya existe."})
    
    if nueva_clave != confirm_clave:
        return jsonify({"mensaje_devuelto": "Las contraseñas tienen que ser iguales."})

    nuevo = Usuario(nombre=nuevo_usuario, password=nueva_clave)
    db.session.add(nuevo)
    db.session.commit()
    return jsonify({"mensaje_devuelto": "OK"})

    
@app.route("/menu", methods=['GET', 'POST'])
def menu():
    return render_template('menu.html')

@app.route("/stock")
def stock():
    todos = Medicamento.query.all()
    alertas = []

    hoy = date.today()

    for med in todos:
        # 1. Alerta de Stock Mínimo
        if med.stock_actual <= med.stock_minimo:
            alertas.append(f"{med.nombre.capitalize()}: Stock crítico (Cantidad: {med.stock_actual})")
        
        # 2. Alerta de Vencimiento (ejemplo: vence en menos de 30 días)
        dias_para_vencer = (med.fecha_vencimiento - hoy).days
        if 0 <= dias_para_vencer <= 30:
            alertas.append(f"{med.nombre.capitalize()}: Vence en {dias_para_vencer} días (Fecha: {med.fecha_vencimiento.strftime('%d/%m/%Y')})")
        elif dias_para_vencer < 0:
            alertas.append(f"{med.nombre.capitalize()}: ¡VENCIDO! (Fecha: {med.fecha_vencimiento.strftime('%d/%m/%Y')})")

    return render_template("consultarStock.html", lista_alertas=alertas)

@app.route("/mostrarStock", methods=['GET', 'POST'])
def mostrarStock():
    productos_db = Medicamento.query.all()
    lista_medicamentos = []
    
    for producto in productos_db:
        medicamento_dict = {
            "id_medicamento": producto.id_medicamento, 
            "nombre": producto.nombre.capitalize(),
            "precio": producto.precio,
            "stock_actual": producto.stock_actual,
            "stock_minimo": producto.stock_minimo,
            "fecha_vencimiento": producto.fecha_vencimiento.strftime('%Y-%m-%d'),
            "lote": producto.lote.strftime('%Y-%m-%d'),
            "categoria": producto.categoria,
            "proveedor": producto.proveedor,
            "cod_barras": producto.cod_barras,
            "laboratorio": producto.laboratorio,
            "estado": producto.estado
        }
        lista_medicamentos.append(medicamento_dict)
        
    return jsonify({"medicamentos": lista_medicamentos})

@app.route("/paginaValorTotal", methods=['GET', 'POST'])
def paginaValorTotal():
   return render_template('totalMedicamentos.html')     

@app.route('/valorTotal', methods=['GET', 'POST'])
@app.route("/calcularTotal")
def calcular_total():
    todos = Medicamento.query.all()
    total_general = 0
    detalles = []

    for med in todos:
        subtotal = med.precio * med.stock_actual
        total_general += subtotal
        detalles.append({
            "nombre": med.nombre.capitalize(),
            "cantidad": med.stock_actual,
            "precio_unitario": med.precio,
            "subtotal": round(subtotal, 2)
        })

    return jsonify({
        "total_general": round(total_general, 2),
        "detalles": detalles
    })

@app.route("/regMedTemp")
def templateRegMed():
    return render_template('registroMedicamentos.html')

@app.route("/registrarMedicamento", methods=['GET', 'POST'])
def regMed():
    datos = request.get_json()
    fecha_ven = datetime.strptime(datos['ajax_fechaVenMed'], '%Y-%m-%d').date()
    fecha_lote = datetime.strptime(datos['ajax_loteMed'], '%Y-%m-%d').date()
  
    existente = Medicamento.query.filter_by(cod_barras=datos['ajax_codBarMed']).first()
    
    if existente:
        existente.stock_actual += int(datos['ajax_cantidadMed'])
        existente.estado = verficarEstado(existente.stock_actual, existente.stock_minimo, existente.fecha_vencimiento)
        db.session.commit()
        return jsonify({"mensaje_devuelto": "OK", "accion": "actualizado"})
    
    nuevo_med = Medicamento(
        nombre=datos['ajax_nombreMed'].lower(),
        precio=float(datos['ajax_precioMed']),
        stock_actual=int(datos['ajax_cantidadMed']),
        stock_minimo=int(datos['ajax_stockMinMed']),
        fecha_vencimiento=fecha_ven,
        lote=fecha_lote,
        categoria=datos['ajax_catMed'].lower(),
        proveedor=datos['ajax_provMed'].lower(),
        cod_barras=datos['ajax_codBarMed'],
        laboratorio=datos['ajax_labMed'].lower(),
        estado=verficarEstado(datos['ajax_cantidadMed'], datos['ajax_stockMinMed'], fecha_ven)
    )
    
    db.session.add(nuevo_med)
    db.session.commit()
    return jsonify({"mensaje_devuelto": "OK"})

@app.route("/actualizarMedicamento", methods=['POST'])
def actualizar_med():
    datos = request.get_json()
    id_med = datos['ajax_id']
    
    med = Medicamento.query.get(id_med)
    
    if not med:
        return jsonify({"mensaje_devuelto": "Error: No se encontró un medicamento con ese ID."})

    if datos['ajax_nombre']:
        med.nombre = datos['ajax_nombre'].lower()
    if datos['ajax_precio']:
        med.precio = float(datos['ajax_precio'])
    if datos['ajax_stock']:
        med.stock_actual = int(datos['ajax_stock'])

    med.estado = verficarEstado(med.stock_actual, med.stock_minimo, med.fecha_vencimiento)
    
    db.session.commit()
    return jsonify({"mensaje_devuelto": "OK"})

@app.route("/eliminarMedicamento", methods=['POST'])
def eliminar_med():
    datos = request.get_json()
    id_a_borrar = datos['ajax_id']
    
    med = Medicamento.query.get(id_a_borrar)
    
    if med:
        try:
            db.session.delete(med) 
            db.session.commit()    
            return jsonify({"mensaje_devuelto": "OK"})
        except Exception as e:
            db.session.rollback() 
            return jsonify({"mensaje_devuelto": f"Error al eliminar: {str(e)}"})
    
    return jsonify({"mensaje_devuelto": "Error: El ID ingresado no existe."})

if __name__ == '__main__':

    with app.app_context():
        db.create_all()
        print("Base de datos verificada y tablas creadas.")

    app.run(debug=True)