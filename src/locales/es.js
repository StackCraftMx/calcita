// Textos del paquete en español (el idioma por omisión). Cada proyecto puede cambiar cualquiera con `texts` o `translate`
// de ToolkitProvider, con la misma forma: namespace, llaves anidadas, {{variable}} y plurales _one / _other.
export default Object.freeze({
    "table": {
        "search": {
            "placeholder": "Buscar dentro de estos resultados…"
        },
        "count": {
            "records_one": "{{total}} registro",
            "records_other": "{{total}} registros",
            "capped": "más de {{total}} registros",
            "cappedTag": "total aproximado",
            "cappedTooltip": "Puede haber más registros. Agregue un filtro para verlos todos."
        },
        "empty": {
            "default": "Sin registros",
            "filtered": "Ningún registro cumple con los filtros aplicados.",
            "clearFilters": "Quitar los filtros"
        },
        "chips": {
            "applied_one": "{{count}} filtro aplicado",
            "applied_other": "{{count}} filtros aplicados",
            "clearAll": "Limpiar todo"
        },
        "columnFilter": {
            "tooltip": "Filtrar en todos los registros",
            "activeTooltip_one": "{{count}} filtro en esta columna",
            "activeTooltip_other": "{{count}} filtros en esta columna",
            "clear": "Limpiar esta columna",
            "contains": "Contiene"
        },
        "options": {
            "searchPlaceholder": "Buscar opción…",
            "empty": "Sin valores en este resultado",
            "noMatch": "Ninguna opción coincide con “{{text}}”"
        },
        "sort": {
            "tooltip": "Ordenar por esta columna",
            "ascending": "orden ascendente",
            "descending": "orden descendente",
            "clear": "Quitar el orden"
        },
        "selection": {
            "count_one": "{{total}} elegido",
            "count_other": "{{total}} elegidos",
            "allMatching": "Los {{total}} que coinciden están elegidos",
            "allMatchingCapped": "Todos los que coinciden están elegidos",
            "pageSelected_one": "Se eligió el único renglón de esta página.",
            "pageSelected_other": "Se eligieron los {{count}} de esta página.",
            "selectAllMatching": "Elegir los {{total}} que coinciden",
            "selectAllMatchingCapped": "Elegir todos los que coinciden",
            "onlyThisPage": "Elegir solo esta página",
            "clear": "Quitar selección",
            "summaryLabel": "Lo elegido",
            "actionsLabel": "Acciones de los elegidos"
        },
        "goToPage": {
            "page": "Página",
            "of_one": "de {{total}}",
            "of_other": "de {{total}}",
            "ariaLabel": "Ir a la página"
        },
        "pagination": {
            "rowsPerPage": "Filas por página:",
            "displayedRows": "{{from}}–{{to}} de {{total}}",
            "displayedRowsWithoutTotal": "{{from}}–{{to}} de más de {{to}}",
            "first": "Ir a la primera página",
            "last": "Ir a la última página",
            "next": "Ir a la página siguiente",
            "previous": "Ir a la página anterior"
        },
        "quickFilters": {
            "all": "Todos",
            "countAriaLabel": "{{count}} registros"
        },
        "views": {
            "label": "Cómo ver la lista",
            "table": "Tabla",
            "cards": "Tarjetas"
        },
        "cards": {
            "label": "Los registros en tarjetas",
            "pagination": {
                "page": "Página {{page}}",
                "first": "Primera página",
                "last": "Última página",
                "next": "Página siguiente",
                "previous": "Página anterior",
                "start-ellipsis": "Páginas anteriores",
                "end-ellipsis": "Páginas siguientes"
            }
        },
        "cells": {
            "empty": "—"
        },
        "detail": {
            "tooltip": "Ver detalle",
            "ariaLabel": "Ver el detalle de este registro"
        },
        "error": {
            "generic": "No pudimos consultar la tabla."
        },
        "dateRange": {
            "label": "Personalizado",
            "title": "Rango de fechas",
            "from": "Desde",
            "to": "Hasta",
            "fromHelp": "Desde el inicio de ese día",
            "toHelp": "Hasta el final de ese día",
            "invalid": "«Hasta» no puede ser antes de «Desde»",
            "beforeMin": "No puede ser antes del {{date}}.",
            "afterMax": "No puede ser después del {{date}}.",
            "summary": "{{from}} – {{to}}",
            "today": "hoy",
            "clear": "Quitar",
            "apply": "Aplicar"
        },
        "audit": {
            "columns": {
                "occurredAt": "Fecha y hora",
                "event": "Qué pasó",
                "result": "Resultado",
                "actor": "Quién"
            },
            "systemActor": "Proceso automático",
            "eventFilterCaption": "Filtrar por evento",
            "count_one": "{{count}} evento",
            "count_other": "{{count}} eventos",
            "empty": "Todavía no hay eventos registrados."
        }
    },
    "common": {
        "actions": {
            "cancel": "Cancelar",
            "confirm": "Confirmar",
            "retry": "Intentar de nuevo",
            "download": "Descargar",
            "close": "Cerrar",
            "back": "Regresar",
            "reload": "Recargar la página"
        },
        "status": {
            "loading": "Cargando…",
            "noData": "Sin datos"
        },
        "form": {
            "showPassword": "Mostrar contraseña",
            "hidePassword": "Ocultar contraseña",
            "clear": "Borrar el texto",
            "requiredMark": "*",
            "selectPlaceholder": "Elija una opción",
            "characterCount": "{{count}} de {{max}}",
            "copy": "Copiar",
            "copied": "Copiado",
            "copyFailed": "No se pudo copiar.",
            "noOptions": "Ninguna opción coincide",
            "loadingOptions": "Cargando opciones…",
            "pickColor": "Elegir el color",
            "colorContrast": "Contraste sobre blanco: {{ratio}}:1",
            "colorLowContrast": "Este color se lee mal sobre blanco. Pruebe {{suggestion}}.",
            "colorUseSuggestion": "Usar {{color}}",
            "selectAll": "Elegir todos ({{count}})",
            "unselectAll": "Quitar todos",
            "selectMatching": "Elegir los {{count}} que coinciden",
            "unselectMatching": "Quitar los {{count}} que coinciden",
            "moreSelected": "+{{count}} más"
        },
        "selection": {
            "clear": "Quitar selección",
            "actionsLabel": "Acciones de los elegidos",
            "summaryLabel": "Lo elegido"
        },
        "repeating": {
            "row": "Renglón {{number}}",
            "add": "Agregar",
            "removeShort": "Quitar",
            "clearShort": "Limpiar",
            "remove": "Quitar «{{row}}»",
            "clear": "Limpiar «{{row}}»",
            "maxRows_one": "Hasta {{count}} renglón",
            "maxRows_other": "Hasta {{count}} renglones",
            "confirmTitle": "¿Quitar «{{row}}»?",
            "confirmText": "Se eliminará al guardar el formulario.",
            "blockedTitle": "No se puede quitar",
            "understood": "Entendido",
            "rowHeader": "Renglón",
            "actionsHeader": "Acciones",
            "confirmTextNow": "Se eliminará en este momento.",
            "saveRow": "Guardar «{{row}}»",
            "discardRow": "Deshacer los cambios de «{{row}}»"
        },
        "editableTable": {
            "pending_one": "{{count}} renglón con cambios sin guardar.",
            "pending_other": "{{count}} renglones con cambios sin guardar.",
            "saveAll": "Guardar todos",
            "discardAll": "Descartar",
            "notSaved_one": "{{count}} renglón no se guardó. Revise sus errores.",
            "notSaved_other": "{{count}} renglones no se guardaron. Revise sus errores.",
            "confirmTitle": "¿Descartar los cambios sin guardar?",
            "confirmText_one": "Se perderán los cambios de {{count}} renglón.",
            "confirmText_other": "Se perderán los cambios de {{count}} renglones.",
            "discardAndContinue": "Descartar y seguir"
        },
        "transfer": {
            "available": "Disponibles",
            "chosen": "Elegidos",
            "search": "Buscar",
            "markVisible": "Marcar todos los que se ven en «{{list}}»",
            "markedOf": "{{marked}} de {{count}} marcados",
            "moveMarked": "Pasar los marcados a elegidos",
            "moveAll": "Pasar todos a elegidos",
            "returnMarked": "Regresar los marcados a disponibles",
            "returnAll": "Regresar todos a disponibles",
            "emptyAvailable": "No queda nada por elegir.",
            "noMatches": "Nada coincide con «{{text}}».",
            "emptyChosen": "Sin elegidos. Márquelos a la izquierda y páselos con ›."
        },
        "help": {
            "button": "Ayuda de esta pantalla",
            "close": "Cerrar la ayuda",
            "next": "Siguiente",
            "back": "Anterior",
            "done": "Listo",
            "stepOf": "Paso {{current}} de {{total}}",
            "goToStep": "Ir al paso {{number}}",
            "dontShowAgain": "No volver a mostrar al entrar"
        },
        "filterDrawer": {
            "open": "Filtros",
            "openWithCount": "Filtros ({{count}})",
            "title": "Filtros",
            "close": "Cerrar los filtros",
            "apply": "Buscar",
            "clear": "Limpiar",
            "any": "Cualquiera",
            "from": "Desde",
            "to": "Hasta",
            "operator": "Comparación",
            "value": "Cantidad",
            "operators": {
                "eq": "Igual a",
                "gt": "Mayor que",
                "gte": "Mayor o igual",
                "lt": "Menor que",
                "lte": "Menor o igual"
            },
            "rangeBackwards": "Debe ser igual o mayor que «Desde».",
            "dateBeforeMin": "No puede ser antes del {{date}}.",
            "dateAfterMax": "No puede ser después del {{date}}.",
            "chipFrom": "{{label}} desde",
            "chipTo": "{{label}} hasta"
        },
        "recordCard": {
            "open": "Abrir",
            "actions": "Más acciones",
            "showDetails": "Ver detalle",
            "hideDetails": "Ocultar detalle",
            "loading": "Cargando"
        },
        "skeleton": {
            "loading": "Cargando"
        },
        "actionsMenu": {
            "back": "Regresar"
        },
        "wizard": {
            "next": "Siguiente",
            "back": "Anterior",
            "skip": "Omitir este paso",
            "optional": "Opcional",
            "skipped": "Omitido",
            "stepOf": "Paso {{current}} de {{total}}",
            "actionsTop": "Botones del paso, arriba",
            "actionsBottom": "Botones del paso, abajo"
        },
        "language": {
            "switchTo": {
                "es": "Cambiar a español",
                "en": "Cambiar a inglés"
            },
            "switchToNamed": "Cambiar a {{name}}",
            "choose": "Idioma: {{name}}. Elegir otro"
        },
        "colorScheme": {
            "label": "Claro u oscuro",
            "switchTo": {
                "light": "Cambiar a modo claro",
                "dark": "Cambiar a modo oscuro"
            }
        },
        "toast": {
            "done": "Listo",
            "error": "Ocurrió un error",
            "warning": "Atención",
            "info": "Aviso",
            "working": "Procesando…"
        },
        "waiting": {
            "title": "Un momento",
            "text": "Estamos procesando su solicitud. No cierre esta ventana."
        },
        "newBuild": {
            "message": "Hay una versión nueva del sistema. Recargue la página para usarla.",
            "short": "Versión nueva disponible",
            "reload": "Recargar"
        },
        "install": {
            "banner": "Instale esta aplicación en su equipo para abrirla más rápido",
            "action": "Instalar",
            "howTo": "Cómo instalar",
            "dismiss": "Ahora no",
            "gotIt": "Entendido",
            "menuLabel": "Instalar la app",
            "iosModern": {
                "title": "Instalar en su iPhone o iPad",
                "step1": "Toque ⋯ (los tres puntos) junto a la barra de direcciones.",
                "step2": "Toque «Compartir».",
                "step3": "Toque «Agregar a inicio».",
                "step4": "Deje activado «Abrir como app web» y toque «Agregar»."
            },
            "iosClassic": {
                "title": "Instalar en su iPhone",
                "step1": "Toque el botón Compartir (el cuadro con una flecha hacia arriba).",
                "step2": "Toque «Agregar a inicio».",
                "step3": "Toque «Agregar»."
            },
            "androidFirefox": {
                "title": "Instalar en Firefox",
                "step1": "Toque el menú ⋮.",
                "step2": "Toque «Instalar» o «Agregar a pantalla de inicio».",
                "step3": "Confirme."
            }
        },
        "countdown": {
            "done": "Ya terminó",
            "daysShort": "d"
        },
        "pdfViewer": {
            "openInTab": "Abrir en otra pestaña",
            "download": "Descargar"
        },
        "legal": {
            "cookies": {
                "region": "Aviso de cookies",
                "text": "Usamos cookies para que la sesión y sus preferencias funcionen. Al seguir, acepta su uso.",
                "policy": "Política de cookies",
                "accept": "Aceptar"
            },
            "terms": {
                "title": "Términos y condiciones",
                "version": "Versión {{version}}",
                "checkbox": "He leído y acepto los términos",
                "readToEnd": "Lea hasta el final para poder aceptar.",
                "accept": "Acepto",
                "decline": "No acepto",
                "saveFailed": "No se pudo guardar su respuesta. Intente de nuevo."
            }
        },
        "upload": {
            "hint": "Arrastre aquí su archivo",
            "hintMultiple": "Arrastre aquí sus archivos",
            "choose": "Elegir archivo",
            "attach": "Adjuntar",
            "empty": "Ningún archivo elegido",
            "chooseImage": "Elegir imagen",
            "changeImage": "Cambiar la imagen",
            "removeImage": "Quitar la imagen",
            "template": "Descargar la plantilla",
            "chooseMultiple": "Elegir archivos",
            "remove": "Quitar {{name}}",
            "invalidTitle": "Archivo no permitido",
            "invalidType": "Tipo de archivo no válido: «{{name}}».",
            "acceptedTypes": "Tipos permitidos: {{accept}}",
            "mediaNames": {
                "image": "imagen",
                "audio": "audio",
                "video": "video"
            },
            "tooLarge": "«{{name}}» pesa más de {{max}}.",
            "tooLargeShort": "Pesa más de lo permitido",
            "totalTooLarge": "Con «{{name}}», los archivos pesan más de {{max}} en total.",
            "totalTooLargeShort": "Entre todos pesan más de lo permitido",
            "tooManyFiles_one": "Se puede subir {{count}} archivo como máximo.",
            "tooManyFiles_other": "Se pueden subir {{count}} archivos como máximo.",
            "maxSizeHint": "Hasta {{max}} por archivo",
            "maxTotalSizeHint": "Hasta {{max}} entre todos",
            "maxFilesHint_one": "Hasta {{count}} archivo",
            "maxFilesHint_other": "Hasta {{count}} archivos",
            "summary_one": "{{count}} archivo · {{total}}",
            "summary_other": "{{count}} archivos · {{total}}",
            "summaryOf_one": "{{count}} archivo · {{total}} de {{max}}",
            "summaryOf_other": "{{count}} archivos · {{total}} de {{max}}",
            "upload": "Cargar",
            "replace": "Sustituir",
            "cancel": "Cancelar",
            "download": "Bajar el archivo",
            "failed": "No se pudo subir el archivo. Intente otra vez.",
            "starting": "Empezando la subida…",
            "processing": "Revisando el archivo…",
            "cancelled": "Se canceló la subida.",
            "amount": "{{loaded}} de {{total}}",
            "speed": "{{size}}/s",
            "remaining_one": "falta {{count}} segundo",
            "remaining_other": "faltan {{count}} segundos",
            "status": {
                "pending": "Por cargar",
                "uploading": "Subiendo {{percent}} %",
                "processing": "Procesando",
                "uploaded": "Cargado",
                "failed": "No se cargó"
            },
            "pond": {
                "loading": "Cargando",
                "loadError": "No se pudo cargar",
                "waitingForSize": "Calculando el peso",
                "sizeNotAvailable": "Peso no disponible",
                "invalidField": "Hay archivos que no son válidos",
                "processing": "Subiendo",
                "processingComplete": "Subido",
                "processingAborted": "Subida cancelada",
                "processingError": "No se pudo subir",
                "noTransferId": "No se pudo iniciar la subida",
                "revertError": "No se pudo deshacer",
                "removeError": "No se pudo quitar",
                "tapToCancel": "toque para cancelar",
                "tapToRetry": "toque para reintentar",
                "tapToUndo": "toque para deshacer",
                "remove": "Quitar",
                "abortLoad": "Cancelar",
                "retryLoad": "Reintentar",
                "abortProcessing": "Cancelar",
                "undoProcessing": "Deshacer",
                "retryProcessing": "Reintentar",
                "processItem": "Subir"
            }
        },
        "download": {
            "formats": {
                "pdf": {
                    "label": "PDF",
                    "hint": "Para leer, imprimir o archivar"
                },
                "xlsx": {
                    "label": "Excel",
                    "hint": "Para filtrar y cruzar con otros datos"
                },
                "csv": {
                    "label": "CSV",
                    "hint": "Texto plano, para importar a otro sistema"
                }
            }
        },
        "downloads": {
            "title": "Descargas",
            "summaryDownloading_one": "Descargando {{count}} archivo…",
            "summaryDownloading_other": "Descargando {{count}} archivos…",
            "summaryCompleted_one": "{{count}} descarga lista",
            "summaryCompleted_other": "{{count}} descargas listas",
            "summaryFailed_one": "{{count}} descarga no se pudo completar",
            "summaryFailed_other": "{{count}} descargas no se pudieron completar",
            "collapse": "Minimizar",
            "expand": "Ver descargas",
            "close": "Cerrar",
            "cancel": "Cancelar descarga",
            "cancelOf": "Cancelar la descarga de {{name}}",
            "completedOf": "{{name}} descargado",
            "failedOf": "No se pudo descargar {{name}}",
            "canceledOf": "Se canceló la descarga de {{name}}",
            "preparing": "Preparando el archivo…",
            "progressOf": "{{loaded}} de {{total}}",
            "progressLoaded": "{{loaded}} descargados",
            "failed": "No se pudo descargar",
            "canceled": "Cancelada"
        },
        "charts": {
            "viewAsTable": "Ver como tabla",
            "legend": "Qué es cada serie",
            "viewAsChart": "Ver como gráfica",
            "less": "Menos",
            "more": "Más",
            "day": "Día"
        }
    },
    "layout": {
        "skipToContent": "Saltar al contenido",
        "barActions": {
            "more": "Más acciones"
        },
        "drawer": {
            "open": "Abrir el menú",
            "ariaLabel": "Menú principal",
            "expand": "Abrir el menú lateral",
            "collapse": "Encoger el menú lateral",
            "more": "Más",
            "showTabs": "Ver las pestañas",
            "editTabs": "Editar la barra",
            "editTabsHint": "Elija hasta {{count}} pantallas. Las demás quedan en «Más».",
            "tabInBar": "{{label}} en la barra",
            "resetTabs": "Restablecer",
            "doneEditing": "Listo",
            "scrollDown": "Ver más del menú",
            "scrollUp": "Ver lo de arriba del menú",
            "submenuBack": "Regresar"
        },
        "account": {
            "open": "Abrir el menú de su cuenta",
            "panel": "Su cuenta",
            "myProfile": "Mi perfil"
        },
        "settings": {
            "open": "Ajustes",
            "language": "Idioma",
            "colorScheme": "Claro u oscuro",
            "light": "Claro",
            "dark": "Oscuro",
            "system": "Automático"
        },
        "fontSize": {
            "label": "Tamaño de letra",
            "normal": "Normal",
            "large": "Grande",
            "xLarge": "Muy grande"
        },
        "languageName": {
            "es": "Español",
            "en": "English"
        },
        "breadcrumbs": "Dónde está",
        "signOut": "Salir",
        "navigating": "Cargando la pantalla"
    },
    "auth": {
        "signIn": {
            "title": "Iniciar sesión",
            "subtitle": "Entre con su correo y su contraseña.",
            "email": "Correo electrónico",
            "password": "Contraseña",
            "remember": "Mantener la sesión abierta en este equipo",
            "submit": "Entrar",
            "forgot": "¿Olvidó su contraseña?"
        },
        "forgotPassword": {
            "title": "Recuperar su contraseña",
            "subtitle": "Escriba su correo. Le enviaremos un enlace para elegir una contraseña nueva.",
            "email": "Correo electrónico",
            "submit": "Enviar el enlace",
            "sentTitle": "Revise su correo",
            "sent": "Si {{email}} tiene una cuenta, le llegará un enlace en unos minutos. Si no lo ve, revise el correo no deseado.",
            "backToSignIn": "Regresar a iniciar sesión"
        },
        "changePassword": {
            "title": "Cambiar contraseña",
            "current": "Contraseña actual",
            "next": "Contraseña nueva",
            "confirm": "Repita la contraseña nueva",
            "submit": "Cambiar contraseña",
            "mismatch": "Las dos contraseñas nuevas no son iguales.",
            "sameAsCurrent": "La contraseña nueva debe ser distinta de la actual.",
            "notAccepted": "La contraseña nueva no cumple los requisitos.",
            "done": "Su contraseña cambió."
        },
        "passwordRules": {
            "title": "La contraseña nueva debe tener",
            "minLength": "Al menos {{count}} caracteres",
            "lowercase": "Una letra minúscula",
            "uppercase": "Una letra mayúscula",
            "number": "Un número",
            "symbol": "Un símbolo, por ejemplo ! ? # -",
            "met": "ya cumple",
            "missing": "falta"
        }
    },
    "access": {
        "permissions": {
            "countOf": "{{count}} de {{total}}",
            "allOf": "Todos los permisos de {{group}}"
        }
    },
    "metricCard": {
        "trend": {
            "up": "Subió",
            "down": "Bajó",
            "flat": "Sin cambio"
        }
    },
    "errorPage": {
        "goHome": "Ir al inicio",
        "retry": "Intentar de nuevo",
        "reload": "Recargar",
        "newVersion": {
            "title": "Hay una versión nueva",
            "text": "Recargue la página para usarla."
        },
        "notFound": {
            "title": "Esta página no existe",
            "text": "Revise que la dirección esté completa."
        },
        "forbidden": {
            "title": "No tiene permiso para ver esta pantalla",
            "text": "Si necesita acceso, comuníquese con el administrador."
        },
        "serverError": {
            "title": "Algo falló de nuestro lado",
            "text": "No pudimos mostrar esta pantalla. Inténtelo en un momento o comuníquese con soporte."
        }
    },
    "problems": {
        "offline": {
            "title": "Sin conexión",
            "detail": "No se pudo conectar. Revise su conexión e inténtelo de nuevo."
        },
        "unauthenticated": {
            "title": "Necesita iniciar sesión",
            "detail": "Su sesión terminó. Inicie sesión de nuevo."
        },
        "forbidden": {
            "title": "No tiene permiso para realizar esta acción",
            "detail": "No tiene permiso para esta acción. Si lo necesita, comuníquese con el administrador."
        },
        "notFound": {
            "title": "No encontramos lo que busca",
            "detail": "Lo que busca no existe o ya no está disponible."
        },
        "conflict": {
            "title": "No se puede realizar en este momento",
            "detail": "El registro ya no permite esta acción. Actualice la pantalla e inténtelo de nuevo."
        },
        "payloadTooLarge": {
            "title": "Lo que envió es demasiado grande",
            "detail": "El archivo o los datos superan el tamaño máximo permitido."
        },
        "csrfTokenMismatch": {
            "title": "La página necesita actualizarse",
            "detail": "La página quedó desactualizada. Recárguela e inténtelo de nuevo."
        },
        "validation": {
            "title": "Los datos enviados no son válidos",
            "detail": "Revise los campos marcados e inténtelo de nuevo."
        },
        "tooManyRequests": {
            "title": "Demasiados intentos seguidos",
            "detail": "Demasiados intentos seguidos. Espere un momento e inténtelo de nuevo."
        },
        "serverError": {
            "title": "No pudimos completar su solicitud",
            "detail": "No pudimos completar su solicitud. Inténtelo en un momento o comuníquese con soporte."
        },
        "serviceUnavailable": {
            "title": "El servicio no está disponible",
            "detail": "El servicio no está disponible. Inténtelo más tarde."
        },
        "generic": {
            "title": "No pudimos completar su solicitud",
            "detail": "No pudimos completar su solicitud. Si continúa, comuníquese con soporte."
        },
        "gone": {
            "title": "Esto ya no está disponible",
            "detail": "El enlace o el registro venció o ya se usó."
        }
    },
    "richText": {
        "toolbar": {
            "label": "Formato del texto",
            "textStyle": "Estilo del texto",
            "paragraph": "Texto",
            "heading2": "Título",
            "heading3": "Subtítulo",
            "bold": "Negrita",
            "italic": "Cursiva",
            "underline": "Subrayado",
            "strike": "Tachado",
            "bulletList": "Lista con viñetas",
            "orderedList": "Lista numerada",
            "blockquote": "Cita",
            "codeBlock": "Código",
            "link": "Liga",
            "align": {
                "left": "Alinear a la izquierda",
                "center": "Centrar",
                "right": "Alinear a la derecha"
            },
            "clear": "Quitar el formato",
            "undo": "Deshacer",
            "redo": "Rehacer"
        },
        "linkDialog": {
            "url": "Dirección de la liga",
            "save": "Poner la liga",
            "remove": "Quitar la liga",
            "invalid": "Escriba una dirección web (https://…), un correo (mailto:…) o un teléfono (tel:…)."
        },
        "counter": "{{count}} de {{max}} caracteres"
    },
    "mexico": {
        "efirma": {
            "certificate": "Certificado (.cer)",
            "certificateHelp": "El archivo .cer de la e.firma.",
            "privateKey": "Llave privada (.key)",
            "privateKeyHelp": "El archivo .key de la misma e.firma.",
            "password": "Contraseña de la llave",
            "passwordHelp": "La de la e.firma. No se guarda.",
            "notCertificate": "El archivo no es un certificado. Elija el .cer de la e.firma.",
            "otherRfc": "El certificado es del RFC {{rfc}}, no del {{expected}}.",
            "lockedNotValid": "Se habilita con un certificado vigente.",
            "lockedOtherRfc": "Se habilita con un certificado del RFC {{expected}}.",
            "rfc": "RFC",
            "curp": "CURP",
            "representative": "Representante legal",
            "certificateNumber": "Número de certificado",
            "validity": "Vigencia",
            "validityRange": "Del {{from}} al {{to}}",
            "branch": "Sucursal",
            "verify": "Revisar la e.firma",
            "verified": "La llave y la contraseña son correctas.",
            "verifyFailed": "No se pudo revisar la e.firma. Intente de nuevo.",
            "problems": {
                "notKey": "El archivo no es una llave privada. Elija el .key de la e.firma.",
                "wrongPassword": "La contraseña no es correcta.",
                "otherCertificate": "La llave no es de este certificado."
            },
            "status": {
                "valid": "Vigente",
                "expired": "Vencida",
                "notYetValid": "Aún no vigente"
            }
        },
        "cfdi": {
            "withoutFolio": "Sin serie ni folio",
            "version": "CFDI {{version}}",
            "issuer": "Emite",
            "receiver": "Recibe",
            "issuedAt": "Fecha",
            "uuid": "Folio fiscal",
            "copyUuid": "Copiar el folio fiscal",
            "subtotal": "Subtotal",
            "taxes": "Impuestos",
            "total": "Total",
            "concepts": "Conceptos",
            "description": "Descripción",
            "quantity": "Cantidad",
            "amount": "Importe",
            "otherReceiver": "La factura es para el RFC {{rfc}}, no para el {{expected}}.",
            "notStamped": "La factura no es válida. Le falta el timbre del SAT.",
            "voucherTypes": {
                "I": "Ingreso",
                "E": "Egreso",
                "T": "Traslado",
                "N": "Nómina",
                "P": "Pago"
            }
        }
    },
    "validation": {
        "rfc": "El RFC no es válido. Revise sus letras, la fecha y la homoclave.",
        "curp": "La CURP no es válida. Revise sus 18 caracteres.",
        "clabe": "La CLABE no es válida. Revise sus 18 dígitos.",
        "sameAs": "Debe ser igual a {{other}}.",
        "sameAsUnnamed": "No coincide.",
        "percent": "Escriba un porcentaje entre {{min}} y {{max}}.",
        "postalCode": "El código postal lleva 5 dígitos.",
        "listDuplicate": "Ya está en el renglón {{row}}.",
        "listOrderBetween": "Debe ir entre {{previous}} (renglón {{previousRow}}) y {{next}} (renglón {{nextRow}}).",
        "listOrderAbovePrevious": "Debe ser mayor que {{previous}} (renglón {{previousRow}}).",
        "listOrderBelowPrevious": "Debe ser menor que {{previous}} (renglón {{previousRow}}).",
        "listOrderBelowNext": "Debe ser menor que {{next}} (renglón {{nextRow}}).",
        "listOrderAboveNext": "Debe ser mayor que {{next}} (renglón {{nextRow}}).",
        "listTotalMax": "Entre todos suman {{total}} y el máximo es {{max}}.",
        "minutesFromNow_one": "Elija una hora al menos {{count}} minuto después de ahora.",
        "minutesFromNow_other": "Elija una hora al menos {{count}} minutos después de ahora.",
        "minutesAfter_one": "Debe quedar al menos {{count}} minuto después del inicio.",
        "minutesAfter_other": "Debe quedar al menos {{count}} minutos después del inicio.",
        "default": "El valor no es válido.",
        "required": "Este campo es obligatorio.",
        "notType": "El valor no tiene el formato esperado.",
        "oneOf": "Elija una de las opciones.",
        "notOneOf": "Ese valor no está permitido.",
        "email": "Escriba un correo válido, por ejemplo nombre@empresa.com.",
        "url": "Escriba una dirección web válida.",
        "uuid": "El identificador no es válido.",
        "stringLength_one": "Escriba exactamente {{count}} carácter.",
        "stringLength_other": "Escriba exactamente {{count}} caracteres.",
        "stringMin_one": "Escriba al menos {{count}} carácter.",
        "stringMin_other": "Escriba al menos {{count}} caracteres.",
        "stringMax_one": "Escriba como máximo {{count}} carácter.",
        "stringMax_other": "Escriba como máximo {{count}} caracteres.",
        "matches": "El formato no es válido.",
        "trim": "Quite los espacios al inicio y al final.",
        "lowercase": "Escríbalo en minúsculas.",
        "uppercase": "Escríbalo en mayúsculas.",
        "numberMin": "No puede ser menor que {{min}}.",
        "numberMax": "No puede ser mayor que {{max}}.",
        "lessThan": "Debe ser menor que {{less}}.",
        "moreThan": "Debe ser mayor que {{more}}.",
        "positive": "Debe ser un número positivo.",
        "negative": "Debe ser un número negativo.",
        "integer": "Debe ser un número entero.",
        "dateMin": "La fecha no puede ser anterior a {{min}}.",
        "dateMax": "La fecha no puede ser posterior a {{max}}.",
        "timeMin": "La hora no puede ser anterior a {{min}}.",
        "timeMax": "La hora no puede ser posterior a {{max}}.",
        "monthMin": "El mes no puede ser anterior a {{min}}.",
        "monthMax": "El mes no puede ser posterior a {{max}}.",
        "filesMin_one": "Adjunte al menos {{count}} archivo.",
        "filesMin_other": "Adjunte al menos {{count}} archivos.",
        "fixedToMin": "Se ajustó al mínimo: {{limit}}.",
        "fixedToMax": "Se ajustó al máximo: {{limit}}.",
        "arrayMin_one": "Elija al menos {{count}} opción.",
        "arrayMin_other": "Elija al menos {{count}} opciones.",
        "arrayMax_one": "Elija como máximo {{count}} opción.",
        "arrayMax_other": "Elija como máximo {{count}} opciones.",
        "arrayLength_one": "Elija exactamente {{count}} opción.",
        "arrayLength_other": "Elija exactamente {{count}} opciones."
    },
    "dictionaries": {
        "unknown": {
            "label": "Sin estatus",
            "tooltip": ""
        }
    },
    "security": {
        "passkeys": {
            "cancelled": "No se usó ninguna llave de acceso. Puede intentarlo de nuevo.",
            "alreadyRegistered": "Esa llave de acceso ya está registrada en su cuenta.",
            "wrongDomain": "Las llaves de acceso solo funcionan en la dirección oficial del sistema.",
            "failed": "El navegador no pudo usar la llave de acceso.",
            "unsupported": "Este navegador no admite llaves de acceso."
        },
        "twoStep": {
            "title": "Verificación en dos pasos",
            "description": "Pide un segundo paso al entrar, además de su contraseña.",
            "active": "Activa",
            "activeSince": "Desde {{date}}",
            "inactive": "Sin activar",
            "inactiveTooltip": "Su cuenta solo está protegida por la contraseña.",
            "passkeysTitle": "Llaves de acceso",
            "add": "Agregar",
            "passkeysEmpty": "Entre con la huella, el rostro o el PIN de su equipo.",
            "passkeyUsed": "Usada por última vez {{date}}",
            "passkeyCreated": "Creada {{date}}",
            "removePasskey": "Quitar {{name}}",
            "removePasskeyTooltip": "Quitar esta llave",
            "appTitle": "App autenticadora",
            "appActiveSince": "Activa desde {{date}}",
            "appDescription": "Entre con el código de 6 dígitos de su app.",
            "activate": "Activar",
            "deactivate": "Desactivar",
            "codesTitle": "Códigos de recuperación",
            "codesRemaining_one": "Le queda {{count}} código sin usar.",
            "codesRemaining_other": "Le quedan {{count}} códigos sin usar.",
            "codesNone": "Ya no le quedan códigos. Genere otros.",
            "regenerate": "Generar nuevos",
            "passwordLabel": "Su contraseña actual",
            "passwordRequired": "Escriba su contraseña.",
            "disableTitle": "¿Desactivar la app autenticadora?",
            "disableText": "Si no tiene una llave de acceso, su cuenta quedará protegida solo por la contraseña y sus códigos de recuperación dejarán de servir.",
            "removeTitle": "¿Quitar «{{name}}»?",
            "removeText": "Ya no podrá entrar con esta llave. Bórrela también de su equipo o de su gestor de contraseñas.",
            "remove": "Quitar",
            "regenerateTitle": "¿Generar códigos nuevos?",
            "regenerateText": "Los códigos que tenga ahora dejarán de servir.",
            "generate": "Generar",
            "passkeyDialogTitle": "Agregar una llave de acceso",
            "passkeyDialogText": "Podrá entrar con la huella, el rostro o el PIN de este equipo o de su teléfono, sin escribir su contraseña.",
            "passkeyName": "Nombre para reconocerla (opcional)",
            "passkeyNamePlaceholder": "Por ejemplo: MacBook del trabajo",
            "createPasskey": "Crear llave",
            "totpDialogTitle": "Activar la app autenticadora",
            "totpStep1": "1. Abra su app (Google Authenticator, Microsoft Authenticator, 1Password…) y escanee este código.",
            "totpQrAlt": "Código QR para la app autenticadora",
            "totpCantScan": "Si no puede escanear, escriba esta clave en su app:",
            "totpStep2": "2. Escriba el código de 6 dígitos que muestra la app.",
            "codeLabel": "Código",
            "codeRequired": "Escriba el código de 6 dígitos.",
            "codeFormat": "El código tiene 6 dígitos.",
            "passkeyAdded": "Llave de acceso agregada",
            "passkeyRemoved": "Llave de acceso quitada",
            "appActivated": "App autenticadora activada",
            "appDeactivated": "App autenticadora desactivada"
        },
        "recoveryCodes": {
            "title": "Guarde sus códigos de recuperación",
            "warning": "Es la única vez que los verá. Cada uno sirve una sola vez para entrar sin su teléfono o su llave de acceso.",
            "copyAll": "Copiar todos",
            "download": "Descargar .txt",
            "saved": "Ya los guardé en un lugar seguro",
            "done": "Listo",
            "fileTitle": "{{appName}} · códigos de recuperación",
            "fileAccount": "Cuenta: {{account}}",
            "fileGenerated": "Generados: {{date}}",
            "fileHowTo": "Cada código sirve una sola vez para entrar sin su teléfono o su llave de acceso.",
            "fileKeepSafe": "Guárdelos en un lugar seguro.",
            "fileName": "codigos-recuperacion-{{date}}.txt"
        },
        "secondStep": {
            "intro": "Confirme que es usted para terminar de entrar.",
            "usePasskey": "Usar mi llave de acceso",
            "or": "o",
            "appCodeLabel": "Código de su app autenticadora",
            "appCodeHelp": "Escriba los 6 dígitos que muestra su app.",
            "recoveryCodeLabel": "Código de recuperación",
            "recoveryCodeHelp": "Uno de los que guardó al activar la verificación. Cada uno sirve una sola vez.",
            "recoveryCodeRequired": "Escriba uno de sus códigos de recuperación.",
            "recoveryCodeFormat": "Tienen la forma ABCDE-FGHJK.",
            "confirm": "Confirmar",
            "useRecovery": "Usar un código de recuperación",
            "useApp": "Usar el código de mi app autenticadora",
            "otherAccount": "Entrar con otra cuenta",
            "remainingAttempts_one": "Le queda {{count}} intento.",
            "remainingAttempts_other": "Le quedan {{count}} intentos."
        },
        "sessions": {
            "title": "Mis sesiones",
            "description": "Equipos con su sesión abierta. Si no reconoce alguno, cierre las demás sesiones y cambie su contraseña.",
            "current": "Este equipo",
            "device": "{{browser}} en {{platform}}",
            "otherBrowser": "Otro navegador",
            "otherPlatform": "otro sistema",
            "since": "Desde {{date}}",
            "network": "red {{network}}",
            "onlyThis": "Solo tiene la sesión abierta en este equipo.",
            "closeOthers": "Cerrar la sesión en los demás equipos",
            "confirmTitle": "¿Cerrar la sesión en los demás equipos?",
            "confirmText_one": "Se cerrará la sesión en {{count}} equipo. En este equipo seguirá abierta.",
            "confirmText_other": "Se cerrará la sesión en {{count}} equipos. En este equipo seguirá abierta.",
            "confirm": "Cerrar las demás",
            "closed_one": "Se cerró la sesión en {{count}} equipo",
            "closed_other": "Se cerró la sesión en {{count}} equipos",
            "noneClosed": "No había sesiones abiertas en otros equipos"
        },
        "activity": {
            "title": "Actividad de la cuenta",
            "description": "Actividad reciente. Si no la reconoce, cambie su contraseña.",
            "empty": "Todavía no hay actividad.",
            "from": "{{device}} · red {{network}}",
            "kinds": {
                "signedIn": "Entró",
                "signInFailed": "Intento de entrar con contraseña equivocada",
                "signedOut": "Salió",
                "passwordChanged": "Cambió su contraseña",
                "twoStepEnabled": "Activó la verificación en dos pasos",
                "twoStepDisabled": "Desactivó la verificación en dos pasos",
                "passkeyAdded": "Agregó una llave de acceso",
                "passkeyRemoved": "Quitó una llave de acceso",
                "recoveryCodesGenerated": "Generó códigos de recuperación nuevos",
                "recoveryCodeUsed": "Entró con un código de recuperación",
                "sessionsClosed": "Cerró la sesión en los demás equipos"
            }
        }
    },
    "calendar": {
        "details": {
            "when": "Cuándo",
            "timeRange": "{{date}}, de {{start}} a {{end}}",
            "allDay": "{{date}}, todo el día",
            "location": "Dónde",
            "meeting": "Reunión en línea",
            "join": "Unirse",
            "attendees": "Invitados",
            "attendeesCount_one": "{{count}} invitado",
            "attendeesCount_other": "{{count}} invitados",
            "response": {"accepted": "Va", "declined": "No va", "pending": "Sin responder"},
            "reminder": "Recordatorio",
            "reminderUnit": {
                "atStart": "Al empezar",
                "minutes_one": "{{count}} minuto antes",
                "minutes_other": "{{count}} minutos antes",
                "hours_one": "{{count}} hora antes",
                "hours_other": "{{count}} horas antes",
                "days_one": "{{count}} día antes",
                "days_other": "{{count}} días antes"
            },
            "notes": "Notas"
        },
        "previous": "Anterior",
        "next": "Siguiente",
        "today": "Hoy",
        "view": "Vista del calendario",
        "views": {
            "month": "Mes",
            "week": "Semana",
            "day": "Día",
            "list": "Lista"
        }
    },
    "kanban": {
        "dueCompleted": "Era para el {{date}}",
        "complete": "Terminar «{{title}}»",
        "reopen": "Reabrir «{{title}}»",
        "completed": "Terminada",
        "collapseColumn": "Encoger «{{column}}»",
        "expandColumn": "Abrir «{{column}}»",
        "addCard": "Agregar una tarjeta en {{column}}",
        "addCardPlaceholder": "Título de la tarjeta (Enter para agregar)",
        "cardActions": "Acciones de «{{title}}»",
        "columnActions": "Acciones de {{column}}",
        "dueOverdue": "Venció el {{date}}",
        "dueToday": "Vence hoy",
        "dueOn": "Vence el {{date}}",
        "checklist": "{{done}} de {{total}} pendientes hechos",
        "comments_one": "{{count}} comentario",
        "comments_other": "{{count}} comentarios",
        "attachments_one": "{{count}} adjunto",
        "attachments_other": "{{count}} adjuntos",
        "assignees": "Responsables: {{names}}",
        "instructions": "Espacio para levantar la tarjeta, flechas para moverla y espacio para soltarla. Escape cancela.",
        "lifted": "Levantó «{{title}}», en {{column}}, posición {{position}}.",
        "moving": "Va a {{column}}, posición {{position}}.",
        "dropped": "Soltó «{{title}}» en {{column}}, posición {{position}}.",
        "cancelled": "«{{title}}» se quedó donde estaba.",
        "overLimit": "Pasó el tope de {{limit}} tarjetas.",
        "emptyFiltered": "Ninguna tarjeta de aquí coincide con la búsqueda.",
        "empty": "Sin tarjetas. Arrastre una aquí."
    },
    "sortableTable": {
        "instructions": "Espacio para levantar el renglón, flechas arriba y abajo para moverlo y espacio para soltarlo. Escape cancela.",
        "handleHeader": "Mover",
        "handle": "Mover «{{title}}», posición {{position}}",
        "moveHeader": "Subir o bajar",
        "moveUp": "Subir «{{title}}»",
        "moveDown": "Bajar «{{title}}»",
        "moveUpHint": "Subir",
        "moveDownHint": "Bajar",
        "moved": "«{{title}}» pasó de la posición {{fromPosition}} a la {{position}} de {{total}}.",
        "position": "Orden",
        "lifted": "Levantó «{{title}}», posición {{position}} de {{total}}.",
        "moving": "«{{title}}» va de la posición {{fromPosition}} a la {{position}} de {{total}}.",
        "movingBack": "«{{title}}» regresó a la posición {{position}} de {{total}}.",
        "dropped": "«{{title}}» pasó de la posición {{fromPosition}} a la {{position}} de {{total}}.",
        "cancelled": "«{{title}}» se quedó en la posición {{position}}.",
        "reverted": "No se pudo mover «{{title}}». Regresó a la posición {{position}}.",
        "empty": "Sin renglones.",
        "noValue": "—"
    },
    "inbox": {
        "labels": "Etiquetas",
        "select": "Elegir «{{subject}}»",
        "messageActions": "Acciones de «{{subject}}»",
        "threadCount_one": "{{count}} mensaje en la conversación",
        "threadCount_other": "{{count}} mensajes en la conversación",
        "cc": "Con copia: {{cc}}",
        "openAttachment": "Abrir {{name}}",
        "expandMessage": "Abrir el mensaje de {{name}} ({{date}})",
        "listLabel": "Mensajes",
        "folders": "Carpetas",
        "empty": "No hay mensajes aquí.",
        "noMessageSelected": "Elija un mensaje para leerlo.",
        "star": "Destacar",
        "unstar": "Quitar de destacados",
        "unread": "Sin leer",
        "attachments": "Archivos adjuntos",
        "to": "Para: {{to}}",
        "back": "Regresar",
        "unreadCount_one": "{{count}} sin leer",
        "unreadCount_other": "{{count}} sin leer"
    },
    "account": {
        "reset": {
            "title": "Elegir una contraseña nueva",
            "subtitle": "Escriba la contraseña con la que va a entrar.",
            "done": "Ya puede entrar con su contraseña nueva.",
            "goToSignIn": "Ir a iniciar sesión",
            "missingToken": "El enlace no es válido. Pida uno nuevo en «¿Olvidó su contraseña?».",
            "askAgain": "Pedir otro enlace"
        },
        "profile": {
            "tabs": {
                "label": "Partes de su perfil",
                "data": "Sus datos",
                "security": "Seguridad",
                "preferences": "Preferencias"
            },
            "data": {
                "title": "Sus datos",
                "text": "Así le ven las demás personas en la app.",
                "name": "Nombre",
                "email": "Correo",
                "emailHelp": "Para cambiarlo, comuníquese con el administrador.",
                "phone": "Teléfono (opcional)",
                "phoneInvalid": "Escriba de 7 a 15 dígitos, con + al inicio si es de otro país.",
                "save": "Guardar",
                "saved": "Se guardaron sus datos."
            },
            "password": {
                "title": "Contraseña",
                "text": "Use una contraseña distinta de la de otros sitios."
            },
            "preferences": {
                "title": "Apariencia",
                "text": "Estas preferencias se guardan en este navegador."
            }
        },
        "demo": {
            "totpCode": "Usar el código de ejemplo",
            "totpCodeHelp": "Solo en la demostración. Llena el código que mostraría su app.",
            "passkeyNote": "La llave queda guardada en su equipo. Al terminar la prueba, bórrela de su gestor de contraseñas.",
            "securityNote": "Demostración. Active la verificación, salga y vuelva a entrar para ver el segundo paso. Al recargar la página se borra.",
            "server": {
                "wrongCredentialsTitle": "No pudo entrar",
                "wrongCredentials": "En la demostración se entra con {{email}} y cualquier contraseña.",
                "noSessionTitle": "Su sesión terminó",
                "noSession": "Vuelva a entrar.",
                "validationTitle": "Revise los datos",
                "validationDetail": "Hay campos por corregir.",
                "passwordRequired": "Escriba su contraseña para confirmar.",
                "nameRequired": "Escriba su nombre.",
                "wrongCodeTitle": "El código no coincide",
                "wrongCode": "Escriba el código que muestra su app en este momento.",
                "expiredTitle": "Se acabó el tiempo",
                "expired": "Pasaron más de 5 minutos. Vuelva a escribir su contraseña.",
                "lockedTitle": "Demasiados intentos",
                "locked": "Vuelva a escribir su contraseña.",
                "defaultPasskeyName": "Llave {{number}}",
                "profileSaved": "Se guardaron sus datos."
            }
        }
    }
});
