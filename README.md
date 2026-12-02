# Taller Mecánico

Aplicación Angular para registrar clientes, consultar mecánicos, vehículos y servicios del taller.

## Ejecutar

```bash
npm install
npm start
```

La aplicación se sirve en `http://localhost:4200/`.

El repositorio conserva además un servidor Express independiente. Se puede iniciar con `npm run start:api` y queda disponible en `http://localhost:3000/api`; la aplicación Angular descrita aquí continúa usando la API externa indicada abajo.

## API

La aplicación usa la API indicada por el curso: `http://vmi3607581.contaboserver.net/taller`.

| Método | Ruta              | Uso                                                                                               |
| ------ | ----------------- | ------------------------------------------------------------------------------------------------- |
| GET    | `/lista`          | Consultar mecánicos                                                                               |
| GET    | `/clientes`       | Consultar clientes                                                                                |
| POST   | `/nuevo_cliente`  | Registrar cliente (`nombre`, `apellido`, `telefono`, `email`)                                     |
| GET    | `/vehiculos`      | Consultar vehículos                                                                               |
| POST   | `/nuevo_vehiculo` | Registrar vehículo (`marca`, `modelo`, `anho`, `id_cliente`)                                      |
| GET    | `/servicios`      | Consultar servicios                                                                               |
| POST   | `/nuevo_servicio` | Registrar servicio (`idvehículo`, `idmecanico`, `costo`, `descripcion`, `estado`, `fechaingreso`) |

La pantalla de servicios permite filtrar los registros por vehículo. La tabla de vehículos muestra todos los registros devueltos por la API, incluidos los que ya existían al abrir la vista. Al crear un servicio se envía la fecha de ingreso y se puede incluir una fecha de salida. La API actual no permite actualizar registros de servicio, así que las fechas de salida y cambios de estado se guardan en `localStorage` y solo aparecen en el navegador actual.

La pantalla de mecánicos permite agregar registros localmente. La API documentada no ofrece endpoints para crear o eliminar mecánicos; los mecánicos agregados se guardan en `localStorage`, no modifican los datos del servidor y no se comparten con otros navegadores. La pantalla de clientes permite consultar los registros. Al registrar un cliente, la interfaz muestra el ID si la respuesta lo incluye; si no, hay que solicitarlo al responsable antes de registrar un vehículo.

La API actualmente responde por HTTP, no por HTTPS. El acceso desde `npm start` funciona; para publicar esta aplicación en un sitio HTTPS, el servidor de la API debe habilitar HTTPS o proporcionar un proxy seguro.
