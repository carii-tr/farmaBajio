# FarmaBajío

## Examen Parcial 3 - Ingeniería de Datos I

**Universidad Autónoma de Aguascalientes**

**Alumna:** Vanessa Carolina Torres Rojas

**Diciembre de 2026**

## Descripción

Proyecto académico que implementa diferentes funcionalidades
de MongoDB para el caso de estudio FarmaBajío, una cadena de
farmacias con sucursales en Aguascalientes, Zacatecas y Jalisco.

Se implementaron las siguientes funcionalidades:

- Modelado de documentos.
- Validación mediante JSON Schema.
- Generación de datos sintéticos.
- Creación y comparación de índices.
- Replicación mediante replica sets.
- Elección automática de un nuevo primario.
- Resincronización de información.
- Sharding mediante una clave de tipo hash.
- Comparación de consultas distribuidas.

## Tecnologías utilizadas

- MongoDB 8.0
- Mongosh
- Docker Desktop
- Docker Compose
- JavaScript
- PowerShell
- Git y GitHub
- Visual Studio Code

## Estructura del repositorio

    FarmaBajio/
    |
    |-- docker/
    |   |-- compose-replica.yml
    |   |-- compose-sharding.yml
    |
    |-- evidencias/
    |   |-- parte_II/
    |   |-- parte_III/
    |   |-- parte_IV/
    |
    |-- scripts/
    |   |-- 01_inicializar_replica.js
    |   |-- 02_crear_colecciones.js
    |   |-- 03_generar_catalogos.js
    |   |-- 04_generar_recetas.js
    |   |-- 05_validar_recetas.js
    |   |-- 06_comparar_indices.js
    |   |-- 07_verificar_replicacion.js
    |   |-- 08_probar_failover.ps1
    |   |-- 09_insertar_recetas_replica.js
    |   |-- 10_escritura_failover.js
    |   |-- 11_verificar_resincronizacion.js
    |   |-- 12_generar_ventas.js
    |   |-- 13_inicializar_sharding.ps1
    |   |-- 14_configurar_shard_key.js
    |   |-- 15_verificar_distribucion.js
    |   |-- 16_comparar_consultas.js
    |
    |-- README.md

## Requisitos

Tener instalados Docker Desktop, Docker Compose y Git.

Los comandos se ejecutan desde PowerShell, ubicándose
en la carpeta raíz del repositorio.

    git clone https://github.com/carii-tr/farmaBajio.git
    cd farmaBajio

## Parte I. Selección de modelos NoSQL

Se analizaron los modelos clave-valor, columnas anchas,
documentos, grafos y relacional.

Las respuestas se encuentran en el reporte del examen.

## Partes II y III. Documentos y replicación

### Arquitectura

Se implementó un replica set denominado rsFarma,
conformado por tres servidores:

| Servidor | Contenedor |
|---|---|
| mongo1 | farmabajio-mongo1 |
| mongo2 | farmabajio-mongo2 |
| mongo3 | farmabajio-mongo3 |

Cada servidor cuenta con su propio volumen de almacenamiento.

### Arranque

    docker compose -p farmabajio-replica -f docker/compose-replica.yml up -d

    docker compose -p farmabajio-replica -f docker/compose-replica.yml ps

### Inicialización

    docker cp scripts/01_inicializar_replica.js farmabajio-mongo1:/tmp/01_inicializar_replica.js

    docker exec -it farmabajio-mongo1 mongosh --file /tmp/01_inicializar_replica.js

### Verificación de estados

    docker exec farmabajio-mongo1 mongosh --quiet --eval "printjson(rs.status().members.map(m => ({servidor:m.name,estado:m.stateStr,salud:m.health})))"

Esperar a que exista un primario antes de ejecutar
los scripts de inserción.

Durante las pruebas originales, mongo1 fue elegido
como primario. Si se elige otro servidor, utilizar
el contenedor correspondiente.

### Ejecución de scripts

Para ejecutar un archivo JavaScript se utiliza:

    docker cp scripts/ARCHIVO.js CONTENEDOR:/tmp/ARCHIVO.js

    docker exec -it CONTENEDOR mongosh farmabajio --file /tmp/ARCHIVO.js

Sustituir ARCHIVO.js y CONTENEDOR por los valores
correspondientes.

Orden de ejecución para una instalación nueva:

| Orden | Script | Servidor |
|---:|---|---|
| 1 | 01_inicializar_replica.js | mongo1 |
| 2 | 02_crear_colecciones.js | Primario |
| 3 | 05_validar_recetas.js | Primario |
| 4 | 03_generar_catalogos.js | Primario |
| 5 | 04_generar_recetas.js | Primario |
| 6 | 06_comparar_indices.js | Primario |
| 7 | 09_insertar_recetas_replica.js | Primario |
| 8 | 07_verificar_replicacion.js | Primario y secundario |
| 9 | 08_probar_failover.ps1 | PowerShell |
| 10 | 10_escritura_failover.js | Nuevo primario |
| 11 | Reincorporación de mongo1 | PowerShell |
| 12 | 11_verificar_resincronizacion.js | mongo1 |

### Modelo documental

La base de datos farmabajio contiene cinco colecciones:

- pacientes
- medicos
- sucursales
- medicamentos
- recetas

Las recetas contienen referencias a las colecciones
independientes y un arreglo de medicamentos con sus dosis.

### Validaciones

Se implementó JSON Schema para rechazar:

- Recetas sin paciente.
- Recetas sin medicamentos.
- Recetas con un arreglo de medicamentos vacío.

También se comprobó la inserción de una receta válida.

### Generación de datos

| Colección | Registros iniciales |
|---|---:|
| Pacientes | 1,000 |
| Médicos | 20 |
| Medicamentos | 50 |
| Sucursales | 3 |
| Recetas | 10,001 |

Se generaron 10,000 recetas sintéticas, adicionales
a la receta utilizada para comprobar las validaciones.

### Comparación de índices

Se creó un índice ascendente denominado idx_paciente
sobre el campo id_paciente.

Resultados obtenidos durante el examen:

| Indicador | Sin índice | Con índice |
|---|---:|---:|
| Estrategia | COLLSCAN | IXSCAN + FETCH |
| Documentos encontrados | 6 | 6 |
| Documentos examinados | 10,001 | 6 |
| Claves examinadas | 0 | 6 |
| Tiempo de ejecución | 10 ms | 5 ms |

Se obtuvo una reducción del 99.94 % en la cantidad
de documentos examinados.

### Prueba de failover

El script de failover reproduce el escenario en el que
mongo1 es el primario original.

Comprobar este requisito antes de ejecutarlo.

    powershell -ExecutionPolicy Bypass -File .\scripts\08_probar_failover.ps1

Durante las pruebas se obtuvieron los siguientes resultados:

| Servidor | Inicial | Durante la falla | Recuperación |
|---|---|---|---|
| mongo1 | PRIMARY | Apagado | SECONDARY |
| mongo2 | SECONDARY | PRIMARY | PRIMARY |
| mongo3 | SECONDARY | SECONDARY | SECONDARY |

El tiempo de recuperación medido fue de 11.798 segundos,
incluyendo la detención del contenedor y la detección
del nuevo primario.

Posteriormente se realizó una inserción en el nuevo
primario mediante los comandos correspondientes
al script 10_escritura_failover.js.

### Reincorporación

    docker start farmabajio-mongo1

    docker compose -p farmabajio-replica -f docker/compose-replica.yml ps

Esperar a que mongo1 se encuentre como secundario antes
de ejecutar el script 11_verificar_resincronizacion.js.

Se comprobó que el servidor original recibió la receta
insertada durante su ausencia.

Cantidad final de recetas: 10,005.

## Parte IV. Sharding

### Arquitectura

Se implementó una infraestructura independiente
del replica set rsFarma.

| Componente | Contenedor | Puerto interno |
|---|---|---:|
| Config server | farmabajio-configsvr | 27019 |
| Shard 1 | farmabajio-shard1 | 27018 |
| Shard 2 | farmabajio-shard2 | 27018 |
| Mongos | farmabajio-mongos | 27017 |

### Inicialización del clúster

    powershell -ExecutionPolicy Bypass -File .\scripts\13_inicializar_sharding.ps1

### Verificación de contenedores

    docker compose -p farmabajio-sharding -f docker/compose-sharding.yml ps

### Conexión al enrutador

    docker exec -it farmabajio-mongos mongosh farmabajio

Desde mongosh se puede comprobar la conexión y los shards:

    db.hello().msg

    db.adminCommand({listShards:1})

### Configuración de la shard key

Se utilizó el campo folio con un índice de tipo hash:

    {folio: "hashed"}

El índice se denomina idx_folio_hashed.

### Ejecución de scripts

Ejecutar los siguientes scripts en el orden indicado,
desde CMD o PowerShell.

Configuración de la colección:

    docker cp scripts/14_configurar_shard_key.js farmabajio-mongos:/tmp/14_configurar_shard_key.js

    docker exec -it farmabajio-mongos mongosh farmabajio --file /tmp/14_configurar_shard_key.js

Generación de ventas:

    docker cp scripts/12_generar_ventas.js farmabajio-mongos:/tmp/12_generar_ventas.js

    docker exec -it farmabajio-mongos mongosh farmabajio --file /tmp/12_generar_ventas.js

Verificación de distribución:

    docker cp scripts/15_verificar_distribucion.js farmabajio-mongos:/tmp/15_verificar_distribucion.js

    docker exec -it farmabajio-mongos mongosh farmabajio --file /tmp/15_verificar_distribucion.js

Comparación de consultas:

    docker cp scripts/16_comparar_consultas.js farmabajio-mongos:/tmp/16_comparar_consultas.js

    docker exec -it farmabajio-mongos mongosh farmabajio --file /tmp/16_comparar_consultas.js

### Distribución de ventas

Se generaron 50,000 ventas sintéticas con los campos:

- folio
- sucursal
- fecha
- cliente
- total

Los resultados obtenidos fueron:

| Shard | Documentos | Porcentaje |
|---|---:|---:|
| rsShard1 | 25,083 | 50.166 % |
| rsShard2 | 24,917 | 49.834 % |
| Total | 50,000 | 100 % |

### Consultas distribuidas

Se comparó una consulta por el folio VTA-00001
y una consulta por la sucursal de Aguascalientes.

| Indicador | Por folio | Por sucursal |
|---|---:|---:|
| Estrategia | SINGLE_SHARD | SHARD_MERGE |
| Shards consultados | 1 | 2 |
| Documentos encontrados | 1 | 16,704 |
| Documentos examinados | 1 | 50,000 |
| Tiempo de ejecución | 11 ms | 41 ms |

La consulta por folio permite localizar el shard
correspondiente mediante la shard key.

La consulta por sucursal requiere consultar ambos shards
y combinar los resultados.

## Parte V. Elección de la shard key

Se analizaron los campos sucursal, fecha, cliente
y la combinación de sucursal y fecha.

También se analizaron las diferencias entre utilizar
un folio consecutivo por rangos y utilizarlo con hash.

Las respuestas se encuentran en el reporte del examen.

## Evidencias

Las capturas de las pruebas realizadas están organizadas
en las siguientes carpetas:

| Parte | Capturas |
|---|---:|
| [Parte II](evidencias/parte_II/) | 16 |
| [Parte III](evidencias/parte_III/) | 11 |
| [Parte IV](evidencias/parte_IV/) | 18 |
| Total | 45 |

Las partes I y V son teóricas, por lo que sus respuestas
se encuentran directamente en el reporte.

## Detención del entorno

Para detener los contenedores sin eliminar los datos:

    docker compose -p farmabajio-replica -f docker/compose-replica.yml stop

    docker compose -p farmabajio-sharding -f docker/compose-sharding.yml stop

Los datos permanecen almacenados en los volúmenes.

No utilizar docker compose down -v si se desea
conservar la información.

## Consideraciones

- El proyecto utiliza datos sintéticos.
- Ambas infraestructuras funcionan de manera independiente.
- Los scripts de inserción se deben ejecutar sobre
  una instalación nueva para evitar registros duplicados.
- Los tiempos de ejecución pueden variar.
- Los resultados de las consultas sobre datos aleatorios
  pueden variar al generar nuevamente los documentos.
- Los roles de los servidores dependen de las elecciones
  realizadas por MongoDB.
- Cada replica set de sharding tiene un solo miembro,
  debido a que se trata de un entorno académico.
- La infraestructura no utiliza autenticación ni publica
  puertos hacia el host.
- La configuración no está destinada a producción.
- Algunos scripts reconstruyen comandos ejecutados
  manualmente durante las pruebas del examen.
- La ejecución integral automatizada desde una instalación
  nueva no ha sido verificada.
