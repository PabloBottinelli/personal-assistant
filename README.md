![Status](https://img.shields.io/badge/STATUS-IN%20DEVELOPMENT-4C9A2A)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)

# Asistente personal

Este proyecto es la segunda versión de [Telegram Personal Assistant](https://github.com/PabloBottinelli/telegram-personal-assistant), un asistente personal que empecé usando desde Telegram. La primera versión me sirve para registrar gastos
e ingresos, llevar deudas y tarjetas, consultar algunos resúmenes, guardar recordatorios y buscar promociones bancarias.

Quiero migrarlo porque la versión actual está hecha con Google Apps
Script y Google Sheets. Me gustaría modernizarla y aprender más sobre tecnologías que también se
usan en proyectos de desarrollo backend y web.

La idea no es dejar Telegram. Quiero seguir usando el bot para cargar
cosas rápido y recibir recordatorios, pero sumar una página web para
consultar los movimientos con más comodidad, aplicar filtros, ver
gráficos y administrar la información.

## Qué quiero construir

-   Un bot de Telegram para registrar movimientos, consultar información
    y recibir avisos.
-   Una aplicación web para revisar y administrar los mismos datos desde
    una interfaz gráfica.
-   Un backend compartido para que Telegram y la web trabajen con las
    mismas reglas.
-   Una base de datos propia para guardar la información y poder
    ejecutar el sistema sin depender de una hoja de cálculo.

## Tecnologías y para qué las voy a usar

  -----------------------------------------------------------------------
  Tecnología                          Para qué la voy a usar
  ----------------------------------- -----------------------------------
  **Node.js**                         Ejecutar el backend.

  **TypeScript**                      Escribir el proyecto con tipos y
                                      detectar errores antes de
                                      ejecutarlo.

  **NestJS**                          Organizar el backend, sus módulos y
                                      la API que van a utilizar Telegram
                                      y la web.

  **grammY**                          Recibir mensajes y botones de
                                      Telegram y responder desde el bot.

  **PostgreSQL**                      Guardar gastos, ingresos, deudas,
                                      tarjetas, recordatorios y el resto
                                      de la información.

  **Prisma**                          Conectar el backend con PostgreSQL,
                                      definir los modelos y manejar los
                                      cambios en la base de datos.

  **Next.js**                         Construir la aplicación web.

  **Tailwind CSS**                    Darle estilos a la interfaz web.

  **Docker**                          Levantar el entorno de desarrollo y
                                      sus servicios de forma consistente,
                                      empezando por PostgreSQL.

  **Vitest / Jest**                   Probar las funciones y los
                                      distintos módulos.

  -----------------------------------------------------------------------

## Cómo quiero que funcione

Telegram y la aplicación web van a ser dos formas distintas de usar el
mismo asistente. Por ejemplo, si registro un gasto desde Telegram,
después debería poder verlo en la web. Si lo cargo desde la web, también
debería quedar disponible cuando consulte los movimientos desde
Telegram.

## Migración

La versión original va a seguir funcionando mientras desarrollo esta
nueva versión. Voy a migrar las funcionalidades de a poco, comprobar que
los resultados coincidan y recién después pensar en pasar el uso diario
al nuevo sistema.

## Autor

| [<img src="https://github.com/PabloBottinelli.png" width="115"><br><sub>Pablo Bottinelli</sub>](https://github.com/PabloBottinelli) |
| :---------------------------------------------------------------------------------------------------------------------------------: |
