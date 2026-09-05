# Guía de instalación — Kanban Palacio

Esta guía es para instalar la app en la PC de la oficina que va a "hostear" el
tablero, de forma que arranque sola con Windows y las demás PCs de la red
puedan acceder desde el navegador.

## 1. Requisitos previos en la PC que hostea

1. Instalar [Node.js LTS](https://nodejs.org/) (versión 20 o superior).
2. Copiar la carpeta completa del proyecto a esa PC (por ejemplo en
   `C:\KanbanPalacio`).

## 2. Instalar dependencias y preparar la base de datos

Abrir una terminal (PowerShell) en la carpeta del proyecto:

```powershell
npm install
npm run build
```

Esto instala todas las dependencias y genera:
- El build de producción del frontend (`packages/client/dist`).
- El build compilado del backend (`packages/server/dist`).

Luego aplicar las migraciones de base de datos (crea el archivo SQLite):

```powershell
cd packages/server
npx prisma migrate deploy
cd ../..
```

## 3. Crear los usuarios

No hay pantalla de registro. Cada usuario se crea con un comando, una sola vez:

```powershell
cd packages/server
npm run add-user -- <usuario> <contraseña> "<Nombre a mostrar>"
```

Ejemplo:

```powershell
npm run add-user -- jperez "unaContraseñaSegura" "Juan Pérez"
```

Repetir por cada persona que necesite acceso. Para agregar o dar de baja
usuarios más adelante, se corre este mismo comando desde esa PC (no hay forma
de hacerlo desde la web, a propósito).

## 4. Instalar y configurar PM2 (para que la app arranque sola)

Instalar PM2 globalmente:

```powershell
npm install -g pm2
npm install -g pm2-windows-startup
pm2-startup install
```

Levantar la app con PM2 (desde `packages/server`, donde está `ecosystem.config.js`):

```powershell
cd packages/server
pm2 start ecosystem.config.js
pm2 save
```

`pm2 save` guarda el estado actual para que `pm2-startup` lo restaure
(`pm2 resurrect`) automáticamente cada vez que arranca Windows.

Comandos útiles para el día a día:

```powershell
pm2 status              # ver si está corriendo
pm2 logs kanban-palacio  # ver logs en vivo
pm2 restart kanban-palacio
```

## 5. IP fija para esa PC

Para que las demás PCs de la red siempre encuentren el tablero en la misma
dirección, conviene que esta PC tenga una **IP fija** en la red local.

La forma más simple (sin tocar el router) es fijarla desde Windows:

1. Panel de control → Redes e Internet → Centro de redes y recursos
   compartidos → clic en la conexión activa → Propiedades.
2. Seleccionar "Protocolo de Internet versión 4 (TCP/IPv4)" → Propiedades.
3. Elegir "Usar la siguiente dirección IP" y completar con una IP dentro
   del mismo rango que usa el router (por ejemplo, si el router entrega
   direcciones `192.168.1.x`, usar algo como `192.168.1.50`), la máscara
   de subred (normalmente `255.255.255.0`) y la puerta de enlace (la IP
   del router, normalmente `192.168.1.1`).

Si no estás seguro del rango de IPs que usa tu red, correr `ipconfig` en
esa misma PC *antes* de cambiar nada, y anotar los valores actuales de
"Dirección IPv4", "Máscara de subred" y "Puerta de enlace predeterminada"
para reutilizarlos.

## 6. Firewall de Windows

Windows puede bloquear conexiones entrantes al puerto 8080. Para permitirlo:

```powershell
netsh advfirewall firewall add rule name="Kanban Palacio" dir=in action=allow protocol=TCP localport=8080
```

(Este comando requiere ejecutar PowerShell como administrador.)

## 7. Acceder desde las otras PCs

Desde cualquier otra computadora de la misma red, abrir el navegador en:

```
http://<IP-fija-de-la-PC>:8080
```

Por ejemplo `http://192.168.1.50:8080`.

Para que sea más cómodo, crear un acceso directo en el escritorio de cada
PC que apunte a esa URL (clic derecho en el escritorio → Nuevo → Acceso
directo → pegar la URL completa).

## 8. Backups

Toda la información vive en un solo archivo:
`packages/server/prisma/dev.db`. Para hacer un backup, alcanza con copiar
ese archivo (idealmente con la app detenida un momento, o al menos evitando
copiarlo en medio de una escritura). Se recomienda programar una copia
periódica (por ejemplo, copiarlo a una carpeta de OneDrive/Drive una vez
por día).
