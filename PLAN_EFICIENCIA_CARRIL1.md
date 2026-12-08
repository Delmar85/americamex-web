# Plan de Eficiencia — Carril 1 (Oficina AmericaMex)

> **Estado:** Aprobado para construir desde oficina · **Repo:** `Delmar85/americamex-web` · **Commit base del Hub:** `798cd5a` (Control de Cobros + Candado Anti-Fuga)
> **Para continuar en otra PC con Antigravity:** Haz `git pull` en este repositorio, lee este archivo completo y construye el **Proyecto Activo #1 (`📲 Mensajes de Hoy`)** en `hub/index.html` + la **Guía de 1 Página Imprimible** para el mostrador.

> **Reglas de este Carril:** Cero experimentos innecesarios · Sistemas a prueba de tontos (equipo de 2–3 personas, nivel 4–6/10) · **Solo 1 proyecto activo a la vez** · Plan B manual + Guía de 1 página para el mostrador.

---

## 1. Auditoría y Poda del Ecosistema Actual

Antes de construir nada nuevo, definimos **qué toca el mostrador diario** y **qué se congela o queda solo para Admin (Delmar)** para eliminar ruido mental.

| Herramienta | Rol Diario | Decisión de Poda | Quién la usa |
| :--- | :--- | :--- | :--- |
| **AmericaMex Hub** (`hub/index.html`) | Base única de clientes, impuestos, trámites y cobros (Supabase) | **SE QUEDA (Núcleo)** — Consolidamos aquí los WhatsApps de hoy | Todo el equipo |
| **WhatsApp Business** | Comunicación con clientes | **SE QUEDA (Núcleo)** — Alimentado en 1 clic desde el Hub + Respuestas Rápidas (Plan B) | Todo el equipo |
| **TaxAct Pro** | Preparación y e-file de impuestos | **SE QUEDA (Núcleo)** — Sin cambios en este proyecto | Preparadores |
| **Square / Zelle** | Cobros y links de pago | **SE QUEDA (Núcleo)** — Sus datos ya se insertan solos en los mensajes de cobro | Todo el equipo |
| **Analítica AI + Firmar PDF** (`Delmar85/americamex-analitica`) | Cotizar rápido, hoja de requisitos y firmar PDFs | **SE QUEDA (Ya simplificada en commit `626a61c`)** — Congelada de cambios nuevos mientras cerramos Proyecto #1 | Todo el equipo |
| **Plan WISP / Reportes / Usuarios** | Cumplimiento IRS y finanzas del dueño | **OCULTO AL MOSTRADOR** — Solo visible para rol `dueno` | Solo Delmar |
| **Encyro / Extractor TaxAct / Traductor Express / Prototipo Revelación** | Mejoras futuras / envío sensible puntual | **CONGELADOS (Backlog)** — No se toca ninguno hasta terminar y validar Proyecto #1 | Backlog |

**Regla de Oro para el Equipo:** En su jornada normal, el equipo solo vive en **3 pestañas del navegador**: **Hub CRM** · **WhatsApp Web/Business** · **Analítica AI** (cuando cotizan o imprimen requisitos), más **TaxAct Pro** en escritorio.

---

## 2. Proyecto Activo #1 (ÚNICO): Bandeja de Salida `"📲 Mensajes de Hoy"`

### El Cuello de Botella Real
Hoy el Hub ya tiene botones de WhatsApp regados en 5 pantallas (*Impuestos, ITIN, Control de Cobros, Solicitudes, Seguimientos*), pero **el equipo tiene que acordarse a mano a quién escribirle** y crear seguimientos uno por uno. Resultado: se pierden 45–60 min diarios buscando chats viejos, clientes con documentos pendientes se enfrían, y dos personas pueden escribirle al mismo cliente el mismo día.

### Solución Simple y A Prueba de Tontos
Crear **1 sola pantalla en el menú lateral del Hub**: **`📲 Mensajes de Hoy`** (`#page-mensajes`, con contador en vivo) que **se llena sola** con los datos que ya viven en Supabase, ordenada por prioridad y con **solo 2 botones por cliente**:
1. **`📲 Mandar WhatsApp`** (abre `https://wa.me/...` con el texto exacto personalizado: nombre, qué doc falta, monto + Zelle/Square, o cita) + botón discreto `📋 Copiar` como respaldo.
2. **`✔ Ya le escribí`** (desaparece de la cola de hoy por 3 días — o 24h en citas — y se sincroniza para todo el equipo para evitar dobles mensajes).

### Las 5 Colas Automáticas (Cero captura extra)
1. **🚨 Cobros urgentes / saldos:** Impuestos en *Listo e-file / Enviado / Enviado correo / Mandar estatal / Aceptado / Archivado* sin liquidar y trámites con saldo pendiente (mensaje incluye monto exacto + Zelle y link de Square de `negocio`).
2. **✍️ Listos para firma:** Declaraciones en `esperando_firmas` con ≥ 1 día (avisa horario o firma en línea).
3. **📄 Faltan documentos:** Declaraciones en `esperando_docs` con ≥ 2 días (inserta automáticamente el campo `que_falta`, ej. *"W-2 de la esposa"*).
4. **📅 Recordatorio de citas:** Citas programadas para **hoy o mañana** (confirma hora y dirección `516 E San Ysidro Blvd`).
5. **📲 Seguimientos manuales:** Recordatorios creados con `+ Seguimiento` que vencen hoy o están atrasados.

### Arquitectura Limpia (Nivel Pro)
- **Cero riesgo de bloqueo de WhatsApp:** Usa `https://wa.me/...` oficial hacia **WhatsApp Business Web/Desktop** — nunca bots no oficiales.
- **Cero SQL nuevo en Supabase:** Para el registro anti-duplicados compartido entre las 2–3 personas del mostrador, reutiliza la tabla existente `tareas` (registro de aviso enviado con `estado = 'hecha'` y `fecha_hecha = hoy` + respaldo instantáneo en memoria/localStorage) para que **todo el equipo vea en tiempo real** a quién ya se le escribió y no se repitan mensajes durante el enfriamiento (3 días; 24h para citas).
- **Plantillas unificadas en 1 solo lugar:**
  - `📄 Faltan documentos`
  - `✍️ Listo para firmar`
  - `💵 Recordatorio de saldo (con Zelle + Square)`
  - `📅 Recordatorio de cita`
  - `✅ Trámite / Taxes listos + invitación a reseña Google 5★` (dejar link Google Maps editable en Datos del Negocio / localStorage si no se provee aún)
  - `🔁 Certificación EDD / Seguimiento general`
- **Acceso directo en Perfil del Cliente:** Botón **`📲 WhatsApp rápido`** que abre las mismas 6 plantillas en 1 clic sin obligar a llenar fechas de tarea.

---

## 3. Plan B Manual (Si se cae internet, el Hub o contestan desde el celular)

Cargar estas **6 Respuestas Rápidas** directamente dentro de **WhatsApp Business** (toma 5 minutos una sola vez y funciona aunque la PC esté apagada):

| Atajo en WhatsApp | Uso | Texto base listo para pegar |
| :--- | :--- | :--- |
| `/docs` | Pedir faltantes | *"Hola 👋, le saluda AmericaMex Tax. Para avanzar con su trámite solo nos falta: [escribir doc]. Puede enviarlo por aquí o traerlo a oficina. ¡Gracias!"* |
| `/firma` | Avisar firma lista | *"Hola 👋, ya está listo su trámite/declaración en AmericaMex Tax. Solo falta su firma para enviarlo. Estamos en 516 E San Ysidro Blvd (Lun–Jue 10am–5pm). ¿Cuándo pasa o prefiere firmar en línea?"* |
| `/pago` | Cobrar saldo | *"Hola 👋, le recordamos su saldo pendiente de $[monto] en AmericaMex Tax. Puede pagar por Zelle ([tu Zelle]), con tarjeta en línea ([tu Square]) o en oficina. ¡Gracias!"* |
| `/cita` | Confirmar cita | *"Hola 👋, le confirmamos su cita en AmericaMex Tax (516 E San Ysidro Blvd) el día [día] a las [hora]. Por favor confírmenos con un 'Sí' si nos acompaña."* |
| `/listo` | Entregar + Reseña | *"¡Buenas noticias! 🎉 Su trámite/declaración ya quedó listo/aceptado. Muchas gracias por su confianza. Si le gustó el trato, nos ayuda muchísimo con una reseña de 5★ aquí: https://www.google.com/search?q=americamex#lrd=0x80d9494e3ddb2005:0xde5fc8cbf0d502c3,3,,,,"* |
| `/ubicacion` | Dirección y horario | *"📍 AmericaMex Tax & Multi-Services · 516 E San Ysidro Blvd, San Ysidro, CA 92173 · Tel: (619) 800-6128 · Horario: Lun–Jue 10:00am–5:00pm."* |

---

## 4. Guía de 1 Página para el Equipo (Imprimible)

Entregar un HTML imprimible de **1 sola hoja carta** (`Guia_1_Pagina_Equipo_AmericaMex.html`) para laminar o pegar junto a cada monitor con las **3 rutinas fijas del mostrador**:
1. **10:00 AM (10 min):** Abrir Hub → **`📲 Mensajes de Hoy`** → picar `📲 Mandar` y `✔ Ya le escribí` de arriba hacia abajo hasta vaciar la lista.
2. **Durante el día:** Atender mostrador normalmente (si alguien pregunta requisitos → Analítica AI `Solo Requisitos`; si paga → `💵 Cobrar` en Hub).
3. **4:45 PM (5 min):** Revisar **`💵 Control de Cobros`** (0 fugas en Taxes) + **`🔐 Corte de caja`**.

---

## 5. Checklist de Ejecución y Verificación

- [x] Confirmar con Delmar: tiempos de cola (2d docs / 1d firmas / 3d enfriamiento) y link de reseñas de Google Maps *(configurado por defecto en `hub/index.html` y editable en ⚙️ Ajustes)*.
- [x] Implementar `#page-mensajes` (`📲 Mensajes de Hoy`) + anti-duplicados compartido + botón `📲 WhatsApp rápido` en `hub/index.html`.
- [x] Validar sintaxis JS de `hub/index.html` (0 errores).
- [x] Generar `Guia_1_Pagina_Equipo_AmericaMex.html` (1 hoja carta lista para `Ctrl + P`).
- [ ] Hacer `git commit` + `git push origin main` y verificar `HTTP 200` en `https://delmar85.github.io/americamex-web/hub/`.

---

## 6. Menú Oficial de Precios — Temporada 1 (Escalón Suave · Digital vs. Presencial vs. Refundo)

*(Referencia oficial acordada para oficina, mostrador y futura actualización de Analítica AI — después de cerrar Proyecto #1).*

| Servicio | **Digital Express** *(WhatsApp + Video 90s · Pago hoy)* | **Presencial** *(Escritorio · Pago hoy)* | **De tu Reembolso con Refundo** *(Total todo incluido: prep + banco)* |
| :--- | :---: | :---: | :---: |
| **W-2 sencillo** *(1–2 W-2)* | **$125** | **$145** | **$235 – $245** |
| **W-2 Familia / Créditos** *(EIC, CTC, CalEITC, 1095-A, Casa)* | **$150** | **$175** | **$265 – $275** |
| **1099 / Uber / Contratista** *(Schedule C)* | **$185** *(rango $175–$195)* | **$215** | **$295 – $315** |
| **ITIN (`W-7`) + Declaración** | **$225** | **$235** | *(No aplica — envío por correo)* |
| **Corporación / S-Corp / Partnership** | **$800 – $1,050** | Igual | *(Pago directo)* |

**Extras opcionales y trámites adicionales:**
- **📅 Impuestos de año atrasado:** **+$25** por año atrasado
- **🔑 Recuperación de IP PIN / Cuenta IRS (`ID.me`):** **$40** (verificación rápida) · **$60** (si requiere video llamada con agente de `ID.me`) *(gratis si el cliente lo consigue por su cuenta)*
- **🏠 Propiedad en renta (`Schedule E`):** **+$85**
- **🗺️ Estado adicional:** **+$50**
- **⚡ Prioridad 24 hrs:** **+$35**
- **📬 Cartas / avisos del IRS o FTB y requerimientos fuera de la declaración:** Se cobran aparte según complejidad (desde **$35–$40** cartas sencillas).

> **Cláusula estándar para el cliente:** El precio cubre únicamente la preparación y envío de la declaración acordada. Cualquier trámite, carta, corrección o gestión adicional fuera de la declaración se cotiza aparte según el requerimiento.
> **Regla de transparencia (EFIN / IRS Pub. 1345):** En operaciones con **Refundo**, siempre mostrar y firmar el desglose exacto entre tarifa bancaria de Refundo (~$50–$60) y honorarios de oficina antes de transmitir.

