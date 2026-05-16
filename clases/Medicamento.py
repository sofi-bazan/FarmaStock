import datetime

class Medicamento:
    def __init__(self, id_medicamento: int, nombre: str, precio: float, stock_actual: int, stock_minimo: int, fecha_vencimiento: datetime.date, lote: datetime.date, categoria: str, proveedor: str, cod_barras: int, laboratorio: str, estado: str):
        self.id_medicamento = id_medicamento
        self.nombre = nombre
        self.precio = precio
        self.stock_actual = stock_actual
        self.stock_minimo = stock_minimo
        self.fecha_vencimiento = fecha_vencimiento
        self.lote = lote
        self.categoria = categoria
        self.proveedor = proveedor
        self.cod_barras = cod_barras
        self.laboratorio = laboratorio
        self.estado = estado

    def agregar_stock(self, cantidad: int):
        if cantidad > 0:
            self.stock_actual += cantidad
            print(f"Se agregaron {cantidad} unidades. Nuevo stock de {self.nombre}: {self.stock_actual}")
        else:
            print("La cantidad a agregar debe ser mayor a cero.")

    def restar_stock(self, cantidad: int):
        if cantidad > 0:
            if self.stock_actual >= cantidad:
                self.stock_actual -= cantidad
                print(f"Se restaron {cantidad} unidades. Nuevo stock de {self.nombre}: {self.stock_actual}")
                if self.stock_actual < self.stock_minimo:
                    print(f"¡Advertencia! El stock de {self.nombre} está por debajo del mínimo.")
            else:
                print(f"No hay suficiente stock de {self.nombre} para restar {cantidad} unidades. Stock actual: {self.stock_actual}")
        else:
            print("La cantidad a restar debe ser mayor a cero.")

    def mostrar_informacion(self):
        print("--- Información del Medicamento ---")
        print(f"ID: {self.id_medicamento}")
        print(f"Nombre: {self.nombre}")
        print(f"Precio: ${self.precio:.2f}")
        print(f"Stock Actual: {self.stock_actual}")
        print(f"Stock Mínimo: {self.stock_minimo}")
        print(f"Fecha de Vencimiento: {self.fecha_vencimiento.strftime('%d/%m/%Y')}")
        print(f"Lote: {self.lote}")
        print(f"Categoría: {self.categoria}")
        print(f"Proveedor: {self.proveedor}")
        print(f"Código de Barras: {self.cod_barras}")
        print(f"Laboratorio: {self.laboratorio}")
        print(f"Estado: {self.estado}")
        print("---------------------------------")

    def to_dict(self):
        return {
            "id_medicamento": self.id_medicamento,
            "nombre": self.nombre,
            "precio": self.precio,
            "stock_actual": self.stock_actual,
            "stock_minimo": self.stock_minimo,
            "fecha_vencimiento": self.fecha_vencimiento.strftime('%Y-%m-%d'),
            "lote": self.lote,
            "categoria": self.categoria,
            "proveedor": self.proveedor,
            "cod_barras": self.cod_barras,
            "laboratorio": self.laboratorio,
            "estado": self.estado
        }