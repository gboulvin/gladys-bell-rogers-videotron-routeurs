# Bell

Supervisión local de routers Bell, Rogers y Vidéotron (Hitron CODA).

## Instalación

Abra **Integraciones**, luego la tienda de integraciones externas, busque **Bell** y haga clic en **Instalar**.

## Configuración

Indique la dirección del router (normalmente `192.168.0.1`), el usuario administrador (a menudo `cusadmin`) y la contraseña, y haga clic en **Probar la conexión**. Todo permanece en su red local; la contraseña nunca se registra. Solo disponible en Canadá.

## Dispositivos

El dispositivo **Router** indica si el router es accesible y cuántos dispositivos están conectados. Se actualiza en el intervalo elegido (mínimo un minuto).

## Escenas y paneles

- Disparadores **Dispositivo conectado** y **Dispositivo desconectado** (filtro por dirección MAC; variables `name`, `mac`, `ip`). No se dispara nada en la primera lectura tras el inicio.
- Acción **Actualizar dispositivos conectados**: lee el router ahora; salidas `online` y `connected_count`; no dispara ningún disparador.
- Widget **Estado del router**: estado, número de dispositivos, lista de dispositivos conectados y botón de actualización.

## Ayuda

Si la prueba falla, compruebe la dirección, las credenciales y que Gladys alcance el router. Protocolo de módems Hitron CODA; otros modelos no son compatibles.
