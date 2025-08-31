import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// === Tipos y modelos ===
type Tamano = 'pequeno' | 'mediano' | 'grande';

enum Estado {
  Pendiente = 'pendiente',
  Preparando = 'preparando',
  Listo = 'pisto',
}
interface Pedido {
  id: number;
  sabor: string; // obligatorio
  tamano: Tamano; // por defecto al crear
  toppings?: string[]; // opcional
  precio: number;
  estado: Estado;
  notas?: string; // opcional
}

type Filtro = {
  estado?: Pedido['estado'];
  texto?: string;
};

// === Clase principal ===
class Heladeria {
  private pedidos: Pedido[] = [];
  private ultimoId = 0;

  constructor(private iva = 0.19) {} // parámetro con valor por defecto

  /** Calcula el precio base + toppings con IVA */
  calcularPrecio = (base: number, toppings: string[] = []): number => {
    // TODO: implementar usando parámetros por defecto y return
    const t = toppings ?? []
    return base * (1 + this.iva) + t.length * 0.5;
  };

  /** Crea y almacena un pedido */
  crearPedido = (
    sabor: string, // word: obligatorio
    tamano: Tamano = 'mediano', // word: por defecto
    toppings?: string[], // word :opcional
    notas = '' // word: por defecto
  ): Pedido => {
    // TODO: crear Pedido con estado 'pendiente' y precio calculado
    // TODO: agregar al arreglo interno y devolverlo
    if (typeof sabor !== 'string' || !sabor.trim()) {
      throw new Error('El sabor es obligatorio y no puede estar vacío');
    }
    const saborEmpty = sabor.trim();

    const precioBase: Record<Tamano, number> = {
      pequeno: 2000,
      mediano: 3000,
      grande: 4000,
    }
    const base = precioBase[tamano];

    const id = ++this.ultimoId;
    const precio = this.calcularPrecio(base, toppings);
    const pedido: Pedido = {
      id,
      sabor: saborEmpty,
      tamano,
      toppings: toppings && toppings.length > 0 ? toppings : undefined,
      precio,
      estado: Estado.Pendiente,
      notas: notas && notas.trim() ? notas : undefined,
    };
    this.pedidos.push(pedido);
    return pedido;  
  };

  /** Prepara un pedido de forma asíncrona */
  prepararPedido = (id: number, ms = 1000): Promise<Pedido> => {
    // TODO: si no existe el id, rechazar la promesa
    const pedido = this.getPedido(id);
    if (!pedido) {
      return Promise.reject(new Error(`No existe el pedido con id ${id}`));
    }

    // TODO: usar setTimeout para simular tiempo de preparación
    pedido.estado = Estado.Preparando;
    return new Promise((resolve) => {
      setTimeout(() => {
        pedido.estado = Estado.Listo;
        resolve(pedido);
      }, ms);
    });
  };

  /** Lista pedidos con filtros opcionales */
  listarPedidos = (filtro?: Filtro): Pedido[] => {
    // TODO: filtrar por estado y/o texto en sabor o notas (case-insensitive)
    // si no hay filtro, devolver todos
    let resultado = [...this.pedidos];
    // si hay un estado en el filtro, filtrar por él
    if (filtro?.estado) {
      resultado = resultado.filter(p => p.estado === filtro.estado);
    }
    // si hay un texto (sabor o notas) en el filtro, filtrar por él (case-insensitive)
    if (filtro?.texto) {
      const texto = filtro.texto.toLowerCase();
      resultado = resultado.filter(
        (p) => p.sabor.toLowerCase().includes(texto) || (p.notas && p.notas.toLowerCase().includes(texto)));
    }
    return resultado;
  };

  getPedido = (id: number): Pedido | undefined => {
    // TODO: devolver el pedido por id
    return this.pedidos.find(p => p.id === id);
  };
}

function mostrarPedidos(pedidos: Pedido[]) {
  pedidos.forEach(p => {
    const toppings = p.toppings ? p.toppings.join(", ") : "Ninguno";
    const notas = p.notas ?? "Ninguna";
    console.log(
      `Id: ${p.id.toString()} | Sabor: ${p.sabor} | Tamaño: ${p.tamano} | Toppings: ${toppings} | Valor: ${p.precio.toFixed(0)} | Estado: ${p.estado} | Notas: ${notas}`
    );
  });
  console.log();
}

// === Ejecución de ejemplo (puedes modificarla) ===
(async () => {
  const shop = new Heladeria(); // usa el IVA por defecto

  // TODO: crear al menos 3 pedidos con variaciones:
  // - uno solo con el sabor (tamaño por defecto, sin toppings)
  const p1 = shop.crearPedido('Vainilla');
  // - uno con tamaño y toppings
  const p2 = shop.crearPedido('Chocolate', 'grande', ['Chips de chocolate']);
  // - uno con notas opcionales
  const p3 = shop.crearPedido('Fresa', 'pequeno', undefined, 'Pocas nueces');

  // TODO: listar todos los pedidos (sin filtro)
  console.log('--- Todos los pedidos ---');
  mostrarPedidos(shop.listarPedidos());
  console.log('');

  // TODO: listar pedidos filtrando por estado 'pendiente'
  console.log('--- Pedidos pendientes ---');
  mostrarPedidos(shop.listarPedidos({ estado: Estado.Pendiente }));
  console.log('');

  // Codigo extra: Mostrar error al preparar un pedido inexistente
  console.log('--- INTENTANDO PREPARAR PEDIDO INEXISTENTE ---');
  try {
    const pError = await shop.prepararPedido(999);
    console.log(pError);
  } catch (e: any) {
    console.error("ERROR:", e.message);
  }
  console.log('');

  // TODO: preparar un pedido con await
  // try { const pListo = await shop.prepararPedido(/* id */); console.log(pListo); } catch (e) { console.error(e); }
  console.log('---  PREPARANDO PEDIDO 1 (await) ---');
  try {
    const pedidoAntes = shop.getPedido(p1.id);
    console.log('Estado antes de preparar: ', {...pedidoAntes});
    const pListo = await shop.prepararPedido(p1.id);
    console.log('Estado despues de preparar: ', {...pListo});
  } catch (e) {
    console.error(e);
  }
  console.log('');

  // TODO: preparar otro pedido con .then().catch() para contrastar
  console.log('--- PREPARANDO PEDIDO 2 (then/catch) ---');
  const pedidoAntes2 = shop.getPedido(p2.id);
  console.log("Estado antes de preparar:", { ...pedidoAntes2 });
  shop.prepararPedido(p2.id).then((pedido) => {console.log("Estado despues de preparar:", { ...pedido });
  }).catch((err) => console.error(err));
})();
