// Prueba de humo del paquete YA CONSTRUIDO (dist/), como lo usaría un proyecto nuevo: el tema por omisión de MUI
// (createTheme() sin variables CSS; los casos que lo dicen, con createToolkitTheme), sin router (la navegación del
// navegador) y sin i18next (los textos del paquete).
// Pinta cada componente en el servidor (react-dom/server) y avisa cuál truena. Se corre después de npm run build:
//   node testing/smokeRender.js
import {Fragment, cloneElement, createElement as h} from 'react';
import {renderToString} from 'react-dom/server';
import Button from '@mui/material/Button';
import TablePagination from '@mui/material/TablePagination';
import {ThemeProvider, createTheme} from '@mui/material/styles';
import {NuqsTestingAdapter} from 'nuqs/adapters/testing';

import {
    BACK_BUTTON_MODE, BackButton, CalendarHeatmap, ColorSchemeToggle, ConfirmDialog, CopyButton, DEFAULT_LANGUAGES, DocumentTitle, DownloadMenu, LanguageToggle, MetricCard,
    ModalWaiting,
    AppLayout, AttachmentsInput, MarkedText, CatalogInput, CookieNotice, Countdown, INPUT_MASK, MaskedInput, PdfViewerDialog, TermsAcceptanceDialog, CheckboxGroupInput, IconBadge, RouteTabs, HelpButton, HelpCarouselDialog, FilterDrawer, RecordCard, RecordCardSkeleton, DefinitionListSkeleton, DetailHeaderSkeleton, TableSkeleton, DashboardSkeleton, SkeletonOverlay, dictionaryEntryOf as smokeEntryOf, ColorInput, FileDropzone, FileInput, FileUploadInput, TransferListInput, SelectInput as MultiSelectInput, FontSizeToggle, IMAGE_SHAPE, ImageInput, TemplateDownloadButton, MENU_LABEL_OVERFLOW, MENU_POSITION, RequireAccess, NewBuildNotice, NumberInput, PageHeader, PageHeading,
    AppearanceSettings, AuthLayout, FormSection, SegmentedControl, GlassLensFilter, GlassPanel, PasswordChecklist, PermissionMatrix, ProfileHeader, QuickFilters, SecretField, SectionCard, StatusChip, Tag,
    TREND_DIRECTION, TextInput, ToolkitProvider, createToolkitTheme, dictionaryEntryOf, formatCurrency, formatDate,
    ActivityLog, ERROR_PAGE_KIND, ErrorPage, SessionsCard, StaleBuildBoundary, InboxLayout, MessageList, MessageView, createBrowserNavigation,
    createHashNavigation, FORM_LABEL_PLACEMENT, FORM_LABEL_WIDTH, FORM_SECTION_VARIANT, TABLE_CELL_FIELD_LAYOUT, RECORD_CARD_FOOTER_ALIGN, REPEATING_LAYOUT, RepeatingFields, SECTION_TITLE_PLACEMENT, TOASTER_POSITION, Toaster, WIZARD_ACTIONS_PLACEMENT, WIZARD_ORIENTATION, WIZARD_STEP_SELECTION, WizardLayout,
} from '@stackcraftmx/calcita';
import {
    ACTIONS_COLUMN_FIELD, ServerTable, StackedCell, TABLE_CARDS_PAGINATION, TABLE_VIEW, TableCardsView, actionsColumn, stackedColumn, statusColumn, textColumn,
} from '@stackcraftmx/calcita/table';
// formik viene con el paquete: Formik se importa de él, como lo haría un proyecto
import {
    ChangePasswordForm, ForgotPasswordForm, FormRepeatingFields, FormSchemaProvider, FormTextField, FormWizard, Formik, SecondStepForm, SignInForm, TwoStepVerificationCard, Yup,
} from '@stackcraftmx/calcita/forms';
import {Formik as FormikBase} from 'formik';
import {FormProvider, useForm} from 'react-hook-form';
import {FormRepeatingFields as HookRepeatingFields, FormTextField as HookTextField} from '@stackcraftmx/calcita/react-hook-form';
import {BarList, ColumnChart} from '@stackcraftmx/calcita/charts';
import {GroupedTimeline} from '@stackcraftmx/calcita/timeline';
import {DateInput, DateTimeInput, INSTANT_FORMAT, MonthInput, TimeInput, zonedDayjs} from '@stackcraftmx/calcita/date-pickers';
import {CfdiSummary, EfirmaFields, readCfdi} from '@stackcraftmx/calcita/mexico';
import {RichTextEditor, RichTextView} from '@stackcraftmx/calcita/rich-text';
import {EventCalendar} from '@stackcraftmx/calcita/calendar';
import {KanbanBoard} from '@stackcraftmx/calcita/kanban';
import {SortableTable} from '@stackcraftmx/calcita/sortable';
import {AccountProvider, ProfileScreen, ResetPasswordScreen, SignInScreen} from '@stackcraftmx/calcita/account';
import {createDemoAccountConnector} from '@stackcraftmx/calcita/account-demo';
// MapView (/maps) no entra: Leaflet usa window al cargarse; en el servidor se carga aparte (en Next, con ssr: false)

const ORDER_STATUS = Object.freeze({pending: dictionaryEntryOf('pending', 'orderStatus.pending', 'warning')});
// un menú con secciones y un submenú, como lo regresa composeMenu
// lo que le llegó a una parte propia del acomodo de Stack (para la prueba de slots)
const StackLayoutProbe = ({children, ...props}) => h('div', {'data-stack-layout': ['spacing', 'direction'].filter((name) => name in props).join(',') || 'none'}, children);

const MENU_ITEMS = [
    {to: '/', label: 'Inicio'},
    {to: '/pedidos', label: 'Pedidos', section: 'Operación', badge: 3},
    {label: 'Catálogos', section: 'Operación', children: [{to: '/catalogos/productos', label: 'Productos'}]},
];
const TOOLKIT_THEME_WITH_GLASS = createToolkitTheme({glass: true});
const TOOLKIT_THEME_WITH_GLASS_SURFACES = createToolkitTheme({glass: {opacity: 0.7, surfaces: true}});
const INBOX_MESSAGE = {
    id: 'm1', from: {name: 'Luis Herrera', email: 'luis@ejemplo.com'}, subject: 'Entrega del lunes', preview: 'Hola',
    receivedAt: '2026-10-17T15:00:00Z', isUnread: true, isStarred: false, hasAttachments: false, to: ['ana@ejemplo.com'],
    body: 'Texto con <b>etiquetas</b>', attachments: [],
};
// la cuenta con el conector de demostración y la sesión ya conocida (en el servidor no corre la primera carga)
const DEMO_CONNECTOR = createDemoAccountConnector({delayMilliseconds: 0, labels: ['Administración']});
const DEMO_SESSION = {user: {id: 'u1', name: 'Ana Martínez Ruiz', email: 'ana@ejemplo.com'}, roles: [], abilities: [], labels: ['Administración']};
const withAccount = (session, screen) => h(AccountProvider, {connector: DEMO_CONNECTOR, initialSession: session}, () => screen);
const PROJECT_TEXTS = {es: {dictionaries: {orderStatus: {pending: {label: 'Pendiente', tooltip: 'Esperando pago'}}}}};
// el tema de un proyecto que cambia las piezas de Calcita como cambia las de MUI (components.Calcita…): estilos de sus partes
// y props por omisión. Colores raros a propósito: si salen en lo pintado, el tema del proyecto llegó a la pieza
const PROJECT_STYLED_THEME = createTheme({
    components: {
        CalcitaStatusChip: {styleOverrides: {root: {color: 'rgb(1, 2, 3)'}, dot: {borderRadius: '2px'}}},
        CalcitaSegmentedControl: {styleOverrides: {root: {gap: '13px'}}},
        CalcitaFormSection: {styleOverrides: {card: {borderRadius: '3px'}, title: {color: 'rgb(4, 5, 6)'}}},
        CalcitaFormRow: {styleOverrides: {label: {color: 'rgb(7, 8, 9)'}}},
        CalcitaMetricCard: {styleOverrides: {root: {borderRadius: 5}, value: {color: 'rgb(10, 11, 12)'}}},
        CalcitaAppLayout: {styleOverrides: {bar: {borderBottom: '7px solid rgb(13, 14, 15)'}}},
        CalcitaSectionCard: {styleOverrides: {title: {color: 'rgb(16, 17, 18)'}}, defaultProps: {title: 'Título del tema'}},
    },
});
const PROJECT_DEFAULT_PROPS_THEME = createTheme({components: {CalcitaStatusChip: {defaultProps: {variant: 'chip'}}}});

// cada caso: su nombre, el componente y un texto que debe salir en lo pintado
// react-hook-form: los renglones como tabla, con su FormProvider (useForm va dentro de un componente)
const HookTableForm = () => {
    const form = useForm({defaultValues: {rows: [{name: 'Ana'}]}});
    return h(FormProvider, form, h(HookRepeatingFields, {
        name: 'rows', emptyRow: {name: ''}, layout: REPEATING_LAYOUT.table, tableColumns: [{key: 'name', header: 'Nombre del contacto'}],
        renderRow: ({nameOf}) => h(HookTextField, {name: nameOf('name'), label: 'Nombre'}),
    }));
};

const CASES = [
    ['PageHeader', h(PageHeader, {title: 'Pedidos del mes', eyebrow: 'VENTAS', subtitle: 'Todos los pedidos'}), 'Pedidos del mes'],
    ['MetricCard con enlace', h(MetricCard, {label: 'Pedidos', value: '1,200', caption: 'este mes', to: '/pedidos'}), 'href="/pedidos"'],
    // sistemas que ya existen, sin router: la app detrás de un prefijo, o con # en la dirección
    ['MetricCard con prefijo sin router', h(ToolkitProvider, {navigation: createBrowserNavigation({basePath: '/portal'})},
        h(MetricCard, {label: 'Pedidos', value: '1,200', to: '/pedidos'})), 'href="/portal/pedidos"'],
    ['MetricCard con # sin router', h(ToolkitProvider, {navigation: createHashNavigation()},
        h(MetricCard, {label: 'Pedidos', value: '1,200', to: '/pedidos'})), 'href="#/pedidos"'],
    ['QuickFilters con contador', h(QuickFilters, {value: 'pending', onChange: () => {}, ariaLabel: 'Estado', options: [{value: '', label: 'Todos', count: 20}, {value: 'pending', label: 'Pendientes', count: 12}]}), 'Pendientes'],
    ['StatusChip con texto del proyecto', h(StatusChip, {dictionary: ORDER_STATUS, value: 'pending'}), 'Pendiente'],
    ['StatusChip con valor nuevo', h(StatusChip, {dictionary: ORDER_STATUS, value: 'shipped'}), 'shipped'],
    ['Tag', h(Tag, {label: 'Nuevo'}), 'Nuevo'],
    ['BackButton sin router', h(BackButton, {fallbackTo: '/pedidos'}), 'Regresar'],
    // el regreso por el historial (por omisión) sigue siendo botón; como liga es un <a> que, sin nada anotado, va a fallbackTo
    ['BackButton por el historial es botón', h(BackButton, {fallbackTo: '/pedidos'}), 'type="button"'],
    ['BackButton como liga va a fallbackTo', h(BackButton, {fallbackTo: '/pedidos', mode: BACK_BUTTON_MODE.link, label: 'Regresar a los pedidos'}), 'href="/pedidos"'],
    ['BackButton como liga desde el tema', h(BackButton, {fallbackTo: '/pedidos'}), 'href="/pedidos"',
        createTheme({components: {CalcitaBackButton: {defaultProps: {mode: BACK_BUTTON_MODE.link}}}})],
    ['DownloadMenu', h(DownloadMenu, {formats: ['xlsx', 'csv'], download: async () => ({blob: new Blob(), fileName: 'a.xlsx'})}), 'Descargar'],
    // el diálogo y la espera van en un portal de MUI, que no se pinta en el servidor: basta con que no truenen
    ['ConfirmDialog abierto', h(ConfirmDialog, {open: true, title: '¿Cancelar el pedido 15?', onConfirm: () => {}, onClose: () => {}}), ''],
    ['ModalWaiting', h(ModalWaiting, {open: true}), ''],
    ['CalendarHeatmap', h(CalendarHeatmap, {startsOn: '2027-01-04', endsOn: '2027-01-31', days: [{date: '2027-01-05', value: 3}], ariaLabel: 'Actividad', valueLabel: 'Pedidos', describeValue: (value) => `${value} pedidos`}), 'Actividad'],
    // sin fechas ni descripción: el último año hasta hoy y el número solo en el globo (antes tronaba)
    ['CalendarHeatmap sin fechas', h(CalendarHeatmap, {days: [], ariaLabel: 'Actividad', valueLabel: 'Pedidos', emptyLabel: 'Sin pedidos este año'}), 'Sin pedidos este año'],
    ['LanguageToggle', h(LanguageToggle), 'EN'],
    // con tres idiomas del proyecto: el botón dice el de ahora y abre el menú; portugués sin traducciones cae al español
    ['LanguageToggle con tres idiomas', h(ToolkitProvider, {language: 'pt', languages: [...DEFAULT_LANGUAGES, {code: 'pt', label: 'Português', locale: 'pt-BR'}]},
        h(LanguageToggle)), 'Idioma: Português. Elegir otro'],
    ['ColorSchemeToggle', h(ColorSchemeToggle), ''],
    // en el servidor no hay pestaña que comparar: no pinta nada, pero no debe tronar (useSyncExternalStore pide su versión del servidor)
    ['NewBuildNotice', h(NewBuildNotice), ''],
    // un botón propio junto a los de la casa y una línea debajo del texto
    ['ErrorPage con lo del proyecto', h(ErrorPage, {kind: ERROR_PAGE_KIND.notFound, extraActions: h('button', null, 'Contactar a soporte'), children: 'Folio 4521'}),
        'Contactar a soporte'],
    // sin canAccess del proyecto, lo que tiene regla no se ve: sale la página de «sin permiso»
    ['RequireAccess sin permiso', h(RequireAccess, {access: {ability: 'users.admin'}}, 'pantalla secreta'), 'No tiene permiso para ver esta pantalla'],
    ['AppLayout lateral con secciones y submenú', h(AppLayout, {brandName: 'Mi app', menuItems: MENU_ITEMS, user: {name: 'Ana López'}}, 'contenido'), 'Operación'],
    ['AppLayout con el menú arriba', h(AppLayout, {brandName: 'Mi app', menuItems: MENU_ITEMS, menuPosition: MENU_POSITION.top}, 'contenido'), 'Catálogos'],
    ['AppLayout sin manejar el desplazamiento', h(AppLayout, {brandName: 'Mi app', menuItems: MENU_ITEMS, scrollRestoration: false}, 'contenido'), 'Operación'],
    ['PageHeading con migas y botones', h(AppLayout, {menuItems: MENU_ITEMS}, h(PageHeading, {
        title: 'Productos', description: 'Todo el catálogo', breadcrumbs: [{label: 'Inicio', to: '/'}, {label: 'Catálogos'}, {label: 'Productos'}], actions: 'Nuevo',
    })), 'Todo el catálogo'],
    ['FontSizeToggle (antes de montar reserva su lugar)', h(FontSizeToggle), ''],
    ['createToolkitTheme con vidrio líquido', h(AppLayout, {brandName: 'Mi app', menuItems: MENU_ITEMS}, 'contenido'), '--calcita-glass-blur, 20px', TOOLKIT_THEME_WITH_GLASS],
    // sin vidrio en el tema, GlassPanel es una tarjeta con sombra; con vidrio, desenfoca
    ['GlassPanel sin vidrio', h(GlassPanel, null, 'controles del mapa'), 'controles del mapa'],
    ['GlassPanel con vidrio', h(GlassPanel, null, 'controles del mapa'), '--calcita-glass-blur, 20px', TOOLKIT_THEME_WITH_GLASS],
    // el lente: los dos filtros SVG van en la página solo con el vidrio en el tema
    ['GlassLensFilter con vidrio', h(GlassLensFilter), 'toolkit-glass-lens-panel', TOOLKIT_THEME_WITH_GLASS],
    // el formulario de Apple: dentro de una FormSection el campo es un renglón (etiqueta a la izquierda)
    ['FormSection con un campo como renglón', h(FormSection, {title: 'Contacto'}, h(TextInput, {label: 'Nombre', value: '', onChange: () => {}})), 'calcita-form-row'],
    // lo que la pantalla pasa en slotProps se suma a los adornos de la casa: antes se perdía el tope de caracteres
    ['TextInput con el tope de la pantalla', h(TextInput, {label: 'Nombre o RFC', value: 'María', onChange: () => {}, slotProps: {htmlInput: {maxLength: 200}}}), 'maxLength="200"'],
    // el contenido lleva material (más transparente que el vidrio: 0.7 - 0.15), no el vidrio de los controles
    ['SectionCard con glass.surfaces y opacidad 0.7', h(SectionCard, {title: 'Resumen'}, 'texto'), '55%, transparent)', TOOLKIT_THEME_WITH_GLASS_SURFACES],
    // el template: entrar, perfil y permisos
    ['AuthLayout con iniciar sesión', h(AuthLayout, {title: 'Iniciar sesión', brandName: 'Mi app'}, h(SignInForm, {onSubmit: async () => {}, forgotPasswordPath: '/olvide'})),
        '¿Olvidó su contraseña?'],
    ['ForgotPasswordForm', h(ForgotPasswordForm, {onSubmit: async () => {}, signInPath: '/entrar'}), 'Enviar el enlace'],
    ['ChangePasswordForm con su lista de reglas', h(ChangePasswordForm, {onSubmit: async () => {}}), 'Al menos 12 caracteres'],
    ['PasswordChecklist con una regla cumplida', h(PasswordChecklist, {password: 'abc', policy: {minLength: 8, lowercase: true}}), 'data-met="true"'],
    ['ProfileHeader con iniciales y perfil', h(ProfileHeader, {name: 'Ana López', email: 'ana@ejemplo.com', chips: ['Supervisor']}), '>AL<'],
    ['PermissionMatrix con un grupo a medias', h(PermissionMatrix, {
        groups: [{key: 'pedidos', label: 'Pedidos', permissions: [{key: 'orders.view', label: 'Ver pedidos'}, {key: 'orders.cancel', label: 'Cancelar pedidos'}]}],
        value: ['orders.view'], onChange: () => {},
    }), '1 de 2'],
    ['MetricCard con tendencia', h(MetricCard, {label: 'Vendido', value: '$1,200.00', trend: {label: '+12.0 %', direction: TREND_DIRECTION.up}}), 'Subió +12.0 %'],
    // el modo de color se conoce hasta montar: en el servidor salen la letra y el idioma
    ['AppearanceSettings', h(AppearanceSettings), 'Tamaño de letra'],
    ['NumberInput con miles y decimales', h(NumberInput, {label: 'Importe', value: '2850000.5', onChange: () => {}}), '2,850,000.50'],
    ['NumberInput con mínimo y máximo (sin aviso hasta salir del campo)', h(NumberInput, {label: 'Monto', value: '900000', onChange: () => {}, min: 5000, max: 500000}), '900,000.00'],
    ['TextInput con máximo: el contador', h(TextInput, {label: 'Referencia', value: 'ABC', onChange: () => {}, maxLength: 12}), '3 de 12'],
    ['TextInput con máximo y fix: el navegador no deja teclear más', h(ToolkitProvider, {limitMode: 'fix'}, h(TextInput, {label: 'Referencia', value: '', onChange: () => {}, maxLength: 12})), 'maxLength="12"'],
    ['SelectInput llena con fix: las que faltan apagadas', h(ToolkitProvider, {limitMode: 'fix'}, h(MultiSelectInput, {label: 'Días', value: ['lun'], onChange: () => {}, multiple: true, maxSelected: 1, options: [{value: 'lun', label: 'Lunes'}, {value: 'mar', label: 'Martes'}]})), 'Lunes'],
    ['CatalogInput con la opción elegida', h(CatalogInput, {label: 'Estado', value: 'JAL', onChange: () => {}, options: [{code: 'JAL', label: 'Jalisco'}]}), 'Jalisco (JAL)'],
    ['ColorInput con su contraste', h(ColorInput, {label: 'Color', value: '#1976D2', onChange: () => {}}), 'Contraste sobre blanco'],
    ['SecretField tapado', h(SecretField, {label: 'Clave', value: 'secreto-123'}), 'type="password"'],
    ['FileDropzone de MUI con límite', h(FileDropzone, {value: null, onChange: () => {}, accept: 'excel', maxSize: '2 MB'}), 'Hasta 2 MB por archivo'],
    ['FileDropzone con «Descargar la plantilla»', h(FileDropzone, {value: null, onChange: () => {}, template: {href: '/plantillas/pagos.xlsx'}}), 'href="/plantillas/pagos.xlsx"'],
    // el cargador mini: por cargar, y uno que ya estaba subido (al editar) con su nombre y «Sustituir»
    ['FileUploadInput por cargar', h(FileUploadInput, {label: 'Identificación oficial', value: '', onChange: () => {}, upload: async () => ({id: 'file-1'})}), 'Por cargar'],
    ['FileUploadInput ya cargado', h(FileUploadInput, {label: 'Comprobante', value: 'file-1', uploadedFile: {name: 'recibo-luz.pdf', size: 120_000}, onChange: () => {}, upload: async () => ({id: 'file-2'})}), 'Sustituir'],
    ['FileInput vacío', h(FileInput, {label: 'Constancia fiscal', value: null, onChange: () => {}, accept: 'pdf'}), 'Ningún archivo elegido'],
    ['FileInput con un archivo ya guardado', h(FileInput, {label: 'Contrato', value: {name: 'contrato-firmado.pdf', size: 245_000}, onChange: () => {}}), 'contrato-firmado.pdf · 245 kB'],
    ['AttachmentsInput con topes', h(AttachmentsInput, {value: [{name: 'factura.pdf', size: 1_200_000}, {name: 'foto.jpg', size: 800_000}], onChange: () => {}, maxFiles: 5, maxTotalSize: '5 MB'}), '2 archivos · 2 MB de 5 MB'],
    ['ImageInput con la imagen guardada', h(ImageInput, {label: 'Foto', value: '/fotos/ana.jpg', onChange: () => {}, shape: IMAGE_SHAPE.rounded}), 'src="/fotos/ana.jpg"'],
    ['ImageInput vacío', h(ImageInput, {label: 'Foto', value: null, onChange: () => {}}), 'Elegir imagen'],
    ['CopyButton con su nombre y el renglón al picar', h(CopyButton, {label: 'Copiar el renglón', value: () => 'a\tb'}), 'aria-label="Copiar el renglón"'],
    ['MaskedInput con el teléfono con espacios', h(MaskedInput, {label: 'Teléfono', mask: INPUT_MASK.phone, value: '5551234567', onChange: () => {}}), 'value="555 123 4567"'],
    // cinco segundos de más: con la máquina ocupada pasaba más de uno entre armar el caso y pintarlo, y salía «00:59:59»
    ['Countdown con días', h(Countdown, {until: Date.now() + (2 * 86_400 + 3600 + 5) * 1000, label: 'Cierra en'}), ' d 01:00:0'],
    ['Countdown que ya terminó', h(Countdown, {until: '2020-01-01T00:00:00Z'}), 'Ya terminó'],
    ['CookieNotice con su política', h(CookieNotice, {version: '2026-11', policyHref: '/docs/cookies.pdf'}), 'Política de cookies'],
    ['TermsAcceptanceDialog cerrado no pinta', h(TermsAcceptanceDialog, {open: false, version: '1', onAccept: () => {}, onDecline: () => {}}, 'Texto'), ''],
    ['PdfViewerDialog cerrado no pinta', h(PdfViewerDialog, {open: false, onClose: () => {}, title: 'Aviso', src: '/aviso.pdf'}), ''],
    ['CfdiSummary con su folio fiscal y el aviso de otro receptor', h(CfdiSummary, {
        expectedReceiverRfc: 'BBB010101BBB',
        cfdi: readCfdi('<cfdi:Comprobante Version="4.0" Total="1160.00" Moneda="MXN" TipoDeComprobante="I"><cfdi:Emisor Rfc="AAA010101AAA" Nombre="EMISOR"/><cfdi:Receptor Rfc="XAXX010101000" Nombre="RECEPTOR"/><tfd:TimbreFiscalDigital UUID="6f2d1c8e-12ab-4cd3-9e0f-0123456789ab"/></cfdi:Comprobante>'),
    }), '6F2D1C8E-12AB-4CD3-9E0F-0123456789AB'],
    ['EfirmaFields vacío con su botón de revisar', h(EfirmaFields, {onChange: () => {}, onVerifyKey: async () => {}}), 'Revisar la e.firma'],
    ['EfirmaFields con disabled por parte (solo el .cer apagado)', h(EfirmaFields, {onChange: () => {}, disabled: {certificate: true}}), 'Contraseña'],
    // el editor se arma en el navegador (immediatelyRender false): en el servidor sale su marco con la etiqueta
    ['RichTextEditor en el servidor con su etiqueta', h(RichTextEditor, {label: 'Notas del pedido', value: '<p>Hola</p>', onChange: () => {}, maxLength: 100}), 'Notas del pedido'],
    ['RichTextView en el servidor no truena', h(RichTextView, {value: '<p onclick="x()">Hola</p><script>x()</script>'}), ''],
    ['TemplateDownloadButton con su API', h(TemplateDownloadButton, {request: async () => ({blob: new Blob(['a']), fileName: 'plantilla.csv'}), format: 'csv'}), 'Descargar la plantilla'],
    ['DocumentTitle con nombre de la app', h(DocumentTitle, {title: 'Pedidos'}), 'Pedidos | Tienda'],
    // sin texto que buscar: la tabla de MUI no pinta sus encabezados en el servidor (solo se revisa que no truene)
    ['ServerTable', h(NuqsTestingAdapter, null, h(ServerTable, {
        fetchPage: async () => ({rows: [], total: 0}), queryKey: 'pedidos', columns: [textColumn({field: 'name', label: 'Nombre'})], ariaLabel: 'Pedidos',
    })), ''],
    // las columnas listas y la vista de tarjetas (la tabla abre en tarjetas: en el servidor, sus esqueletos)
    ['ServerTable con columnas listas y en tarjetas', h(NuqsTestingAdapter, null, h(ServerTable, {
        fetchPage: async () => ({rows: [], total: 0}), queryKey: 'clientes', ariaLabel: 'Clientes', defaultView: TABLE_VIEW.cards,
        fixedColumn: [ACTIONS_COLUMN_FIELD, 'name'],
        columns: [
            actionsColumn({label: 'Acciones', actionsOf: () => [{key: 'open', label: 'Abrir', to: '/clientes/1'}]}),
            stackedColumn({field: 'name', label: 'Empresa', entries: (row) => [row.name, row.rfc], width: 200}),
            statusColumn({field: 'status', label: 'Estado', dictionary: ORDER_STATUS, t: (key) => key}),
        ],
        renderCard: (row) => h(RecordCard, {title: row.name}),
    })), 'role="list"'],
    ['TableCardsView con dos tarjetas y su paginación', h(TableCardsView, {
        rows: [{id: 1, name: 'Acme'}, {id: 2, name: 'Ferretera'}], renderCard: (row) => h(RecordCard, {title: row.name}), rowIdOf: (row) => row.id,
        isLoading: false, page: 0, pageCount: 3, onPageChange: () => {}, hasActiveFilters: false, onClearFilters: () => {},
    }), 'Ferretera'],
    // con el pie de la tabla en vez de las burbujas: el que le pase la tabla, aunque haya varias páginas
    ['TableCardsView con el pie que le pasa la tabla', h(TableCardsView, {
        rows: [{id: 1, name: 'Acme'}], renderCard: (row) => h(RecordCard, {title: row.name}), rowIdOf: (row) => row.id,
        isLoading: false, page: 0, pageCount: 3, onPageChange: () => {}, hasActiveFilters: false, onClearFilters: () => {},
        paginationFooter: h('span', null, 'pie-de-la-tabla'),
    }), 'pie-de-la-tabla'],
    // la tabla en tarjetas con su pie de tabla: «Filas por página» y el conteo en español, como debajo de la tabla
    ['ServerTable en tarjetas con el pie de la tabla', h(NuqsTestingAdapter, null, h(ServerTable, {
        fetchPage: async () => ({rows: [], total: 0}), queryKey: 'cardsFooter', ariaLabel: 'Clientes', defaultView: TABLE_VIEW.cards,
        columns: [textColumn({field: 'name', label: 'Empresa'})], renderCard: (row) => h(RecordCard, {title: row.name}),
        cardsPagination: TABLE_CARDS_PAGINATION.table, showGoToPage: true,
    })), 'Filas por página'],
    // los datos apilados: el principal, uno vacío que no se pinta, uno con etiqueta y nota, y uno con etiqueta sin valor («—»)
    ['StackedCell con datos solos, con etiqueta y vacíos', h(StackedCell, {
        entries: ['Acme', '', {label: 'Régimen', value: 'Moral', note: 'nuevo'}, {label: 'Teléfono', value: null}],
    }), 'title="—"'],
    // las tarjetas dentro de la tabla toman los slotProps de la tabla (mismo nombre en el tema): sin eso los borraban
    ['ServerTable pasa sus slotProps a sus tarjetas', h(NuqsTestingAdapter, null, h(ServerTable, {
        fetchPage: async () => ({rows: [], total: 0}), queryKey: 'slots', ariaLabel: 'Clientes', defaultView: TABLE_VIEW.cards,
        columns: [textColumn({field: 'name', label: 'Empresa'})], renderCard: (row) => h(RecordCard, {title: row.name}),
        slotProps: {cards: {'data-probe': 'cards-from-table'}},
    })), 'data-probe="cards-from-table"'],
    // los renglones que se repiten: dos contactos con su número y «Agregar»; con el mínimo, «Limpiar» en vez de «Quitar»
    // la tarjeta de un registro con sus grupos, su dato principal y su detalle; y su esqueleto
    ['RecordCard completa', h(RecordCard, {title: 'Ana López', eyebrow: 'P-1203', avatar: 'Ana López', status: 'Pagado', onOpen: () => {},
        actions: [{key: 'copy', label: 'Copiar', onClick: () => {}}], groups: [{title: 'Importe', facts: [{label: 'Subtotal', value: '$100.00'}, {label: 'IVA', value: '$16.00'}]}],
        highlight: {label: 'Total', value: '$116.00'}, footer: 'Entrega mañana', details: 'Historial'}), 'Total'],
    ['RecordCardSkeleton', h(RecordCardSkeleton, {groups: 3}), ''],
    // los esqueletos: sin texto a la vista, «Cargando» para el lector de pantalla
    ['DefinitionListSkeleton dice «Cargando»', h(DefinitionListSkeleton, {rows: 4, layout: 'stacked'}), 'aria-label="Cargando"'],
    ['DetailHeaderSkeleton con logotipo, renglones y pestañas', h(DetailHeaderSkeleton, {media: true, lines: 2, tabs: 5}), 'CalcitaDetailHeaderSkeleton-root'],
    ['TableSkeleton con sus columnas', h(TableSkeleton, {rows: 3, columns: 5}), 'role="status"'],
    ['DashboardSkeleton del alto que se le da', h(DashboardSkeleton, {height: 300}), 'height:300px'],
    // encima de algo que sigue montado: lo de abajo se pinta desde el principio y el esqueleto lo tapa
    ['SkeletonOverlay cargando: lo de abajo montado y tapado', h(SkeletonOverlay, {isLoading: true}, h('p', null, 'el tablero')), 'aria-busy="true"'],
    ['SkeletonOverlay cargando: lo de abajo ya está', h(SkeletonOverlay, {isLoading: true}, h('p', null, 'el tablero')), 'el tablero'],
    // cada parte escribe su clase fija en el HTML (como MuiAccordion-region), y la que traiga la pantalla se suma
    ['la parte escribe su clase en el HTML', h(RecordCardSkeleton, {slotProps: {root: {className: 'mine'}}}), 'CalcitaRecordCardSkeleton-root mine'],
    ['cada parte de una pieza escribe la suya', h(RecordCard, {title: 'Ana López'}), 'CalcitaRecordCard-titles'],
    // una parte cambiada por slots es del proyecto: no recibe la clase (un DateInput de /date-pickers avisaba que no la conoce)
    ['la parte cambiada por slots no recibe la clase de Calcita', h(RecordCardSkeleton, {slots: {root: ({className}) => h('div', null, `clase: ${className ?? 'ninguna'}`)}}), 'clase: ninguna'],
    // sin sx de la pantalla, la parte cambiada no recibe la llave vacía (una pieza de la casa puesta ahí la avisaría); con sx, sí
    ['la parte cambiada no recibe un sx vacío', h(SectionCard, {title: 'Resumen', slots: {root: ({children, ...partProps}) => h('section', null, `sx: ${'sx' in partProps ? 'llegó' : 'no llegó'}`, children)}}, 'contenido'), 'sx: no llegó'],
    ['la parte cambiada recibe el sx de la pantalla', h(SectionCard, {title: 'Resumen', sx: {mt: 2}, slots: {root: ({children, sx}) => h('section', null, `sx: ${sx ? 'llegó' : 'no llegó'}`, children)}}, 'contenido'), 'sx: llegó'],
    ['RecordCard con el pie a la derecha', h(RecordCard, {title: 'Ana López', footer: 'Entrega mañana', details: 'Historial',
        footerAlign: RECORD_CARD_FOOTER_ALIGN.end}), 'justify-content:flex-end'],
    // el cajón de búsqueda abierto (va en un portal que no se pinta en el servidor: que no truene con todos sus tipos)
    ['FilterDrawer abierto no truena en el servidor', h(FilterDrawer, {open: true, onClose: () => {}, values: {}, onApply: () => {}, fields: [
        {name: 'status', label: 'Estado', kind: 'multiSelect', options: [{value: 'paid', label: 'Pagado'}]},
        {name: 'quantity', label: 'Piezas', kind: 'numberRange'}, {name: 'total', label: 'Total', kind: 'comparison', prefix: '$'},
        {name: 'created', label: 'Fecha', kind: 'dateRange'}, {name: 'pay', label: 'Pago', kind: 'select', options: []},
    ]}), ''],
    // la ayuda: el botón «?» (la ventana va en un portal que no se pinta en el servidor: que no truene)
    ['HelpButton', h(HelpButton, {onClick: () => {}}), 'Ayuda de esta pantalla'],
    ['HelpCarouselDialog abierta no truena en el servidor', h(HelpCarouselDialog, {open: true, onClose: () => {}, steps: [{title: 'Paso uno', content: 'Hola'}]}), ''],
    // pestañas por ruta, sin router (la navegación del navegador) y en el servidor
    ['RouteTabs por ruta', h(RouteTabs, {ariaLabel: 'Secciones', tabs: [{to: '/', label: 'Resumen', exact: true}, {to: '/payments', label: 'Pagos', badge: 3}]}), 'Pagos'],
    ['RouteTabs por consulta', h(RouteTabs, {ariaLabel: 'Secciones', mode: 'query', tabs: [{value: 'summary', label: 'Resumen'}, {value: 'files', label: 'Documentos'}]}), 'Documentos'],
    // la insignia: suelta y desde un diccionario con su ícono
    ['IconBadge suelta', h(IconBadge, {label: 'Envío asegurado', tone: 'success', variant: 'soft', size: 'medium'}), 'Envío asegurado'],
    ['IconBadge desde un diccionario', h(IconBadge, {dictionary: {card: smokeEntryOf('card', 'paymentMethod.card', 'info', {icon: () => h('svg')})}, value: 'card'}), 'card'],
    // elegir varios: casillas con «Elegir todos», lista de transferencia y la lista desplegable con casillas
    ['CheckboxGroupInput con Elegir todos', h(CheckboxGroupInput, {label: 'Avisos por', value: ['email'], onChange: () => {}, selectAll: true,
        options: [{value: 'email', label: 'Correo'}, {value: 'sms', label: 'SMS', description: 'Al celular'}]}), 'Elegir todos (2)'],
    ['TransferListInput con sus dos columnas', h(TransferListInput, {label: 'Sucursales', value: ['b'], onChange: () => {},
        options: [{value: 'a', label: 'Centro'}, {value: 'b', label: 'Polanco'}]}), 'Elegidos'],
    ['SelectInput varias con casillas y Elegir todos', h(MultiSelectInput, {label: 'Días', value: ['mon'], onChange: () => {}, multiple: true, selectAll: true, checkboxes: true,
        options: [{value: 'mon', label: 'Lunes'}, {value: 'tue', label: 'Martes'}]}), 'Lunes'],
    ['MarkedText con una palabra resaltada y un «<b>» de un dato tal cual', h(MarkedText, {
        text: 'Con <highlight>financiamiento</highlight> y <b>Ana</b>', marks: {highlight: h('strong')},
    }), '<strong>financiamiento</strong>'],
    // slots y slotProps (0.51): una parte cambiada por otro componente y props de más para otra; también desde el tema
    ['RecordCard con slots y slotProps de la pantalla', h(RecordCard, {
        title: 'Ana López', avatar: 'Ana López',
        slots: {avatar: ({children}) => h('span', {'data-own-avatar': 'sí'}, children)},
        slotProps: {root: {className: 'tarjeta-propia', 'data-root': 'sí'}, titles: {'data-titles': 'sí'}},
    }), 'data-own-avatar="sí"'],
    ['RecordCard con slotProps desde el tema', h(RecordCard, {title: 'Ana López'}), 'data-desde-el-tema="sí"',
        createTheme({components: {CalcitaRecordCard: {defaultProps: {slotProps: {root: {'data-desde-el-tema': 'sí'}}}}}})],
    // el panel del menú de la cuenta es la parte menu: lo que la app le pase desde su tema le gana a la colocación de Calcita
    // (el menú cerrado no se pinta en el servidor: una parte propia de prueba dice qué colocación le llegó)
    ['el menú de la cuenta toma su colocación de slotProps.menu del tema', h(AppLayout, {brandName: 'Mi app', menuItems: MENU_ITEMS, user: {name: 'Ana López'}}, 'contenido'),
        'panel: top/left', createTheme({components: {CalcitaAccountMenu: {defaultProps: {
            slots: {menu: ({anchorOrigin}) => h('span', null, `panel: ${anchorOrigin.vertical}/${anchorOrigin.horizontal}`)},
            slotProps: {menu: {anchorOrigin: {vertical: 'top', horizontal: 'left'}}},
        }}}})],
    // la barra de pestañas (con vidrio): el nombre corto de una entrada y el alto que le dice al marco según sus renglones
    ['la barra de pestañas lleva el nombre corto de la entrada', h(AppLayout, {brandName: 'Mi app', user: {name: 'Ana López'},
        menuItems: [{to: '/', label: 'Inicio'}, {to: '/reportes', label: 'Descargas y Excel', mobileLabel: 'Descargas'}]}, 'contenido'),
        '>Descargas</span>', TOOLKIT_THEME_WITH_GLASS],
    ['la barra de pestañas con dos renglones crece con la letra', h(AppLayout, {brandName: 'Mi app', menuItems: MENU_ITEMS, user: {name: 'Ana López'}}, 'contenido'),
        '--calcita-mobile-tab-bar-height:max(60px, calc(2.9375rem + 12px))', TOOLKIT_THEME_WITH_GLASS],
    ['la barra de pestañas con un renglón se queda en 60 px', h(AppLayout, {brandName: 'Mi app', menuItems: MENU_ITEMS, user: {name: 'Ana López'}}, 'contenido'),
        '--calcita-mobile-tab-bar-height:max(60px, calc(2.21875rem + 12px))',
        createToolkitTheme({glass: true, components: {CalcitaMobileTabBar: {defaultProps: {tabLabelLines: 1}}}})],
    ['RecordCard dentro de otra: la de adentro no toma los slots de la de afuera', h(RecordCard, {
        title: 'Afuera', slots: {titles: ({children}) => h('div', {'data-titulos-afuera': 'sí'}, children)},
    }, h(RecordCard, {title: 'Adentro'})), 'data-titulos-afuera="sí"'],
    // una sola opción con un valor que es número (un recordatorio de 60 minutos): tumbaba la pantalla (new Set(60))
    ['SelectInput de una opción con valor numérico', h(MultiSelectInput, {label: 'Recordatorio', value: 60, onChange: () => {},
        options: [{value: 15, label: '15 minutos antes'}, {value: 60, label: 'Una hora antes'}]}), 'Una hora antes'],
    ['FormRepeatingFields con dos renglones', h(Formik, {initialValues: {contacts: [{name: 'Ana'}, {name: 'Luis'}]}, onSubmit: () => {}}, () => h(FormRepeatingFields, {
        name: 'contacts', label: 'Contactos', emptyRow: {name: ''}, maxRows: 5, rowLabelOf: (index) => `Contacto ${index + 1}`,
        renderRow: ({nameOf}) => h(FormTextField, {name: nameOf('name'), label: 'Nombre'}),
    })), 'Contacto 2'],
    ['FormRepeatingFields con el mínimo dice Limpiar', h(Formik, {initialValues: {contacts: [{name: ''}]}, onSubmit: () => {}}, () => h(FormRepeatingFields, {
        name: 'contacts', emptyRow: {name: ''}, renderRow: ({nameOf}) => h(FormTextField, {name: nameOf('name'), label: 'Nombre'}),
    })), 'Limpiar'],
    ['FormTextField', h(Formik, {initialValues: {email: ''}, onSubmit: () => {}}, () => h(FormTextField, {name: 'email', label: 'Correo'})), 'Correo'],
    ['FormWizard con un paso opcional', h(Formik, {initialValues: {email: ''}, onSubmit: () => {}}, () => h(FormWizard, {
        submitLabel: 'Enviar', steps: [{key: 'a', label: 'Datos', fields: ['email'], content: h(FormTextField, {name: 'email', label: 'Correo'})}, {key: 'b', label: 'Extra', optional: true, content: 'nada'}],
    })), 'Opcional'],
    // vertical, con los títulos que se pulsan y abierto en el paso que dice el servidor: solo ese paso tiene sus campos
    ['FormWizard vertical abierto en otro paso', h(Formik, {initialValues: {email: ''}, onSubmit: () => {}}, () => h(FormWizard, {
        submitLabel: 'Enviar', orientation: WIZARD_ORIENTATION.vertical, stepSelection: WIZARD_STEP_SELECTION.free, initialStepKey: 'b',
        steps: [{key: 'a', label: 'Datos', fields: ['email'], content: 'Campos del paso a'}, {key: 'b', label: 'Documentos', content: 'Campos del paso b'}],
    })), 'Campos del paso b'],
    // suelto, sin «Omitir» ni pasos omitidos (ya no son obligatorios)
    ['WizardLayout sin omitir', h(WizardLayout, {
        steps: [{key: 'a', label: 'Datos', content: 'uno'}, {key: 'b', label: 'Fin', content: 'dos'}], activeIndex: 0,
        onBack: () => {}, onNext: () => {}, onStepSelect: () => {}, submitButton: 'Enviar',
    }), 'MuiStepButton'],
    ['BarList', h(BarList, {items: [{key: 'a', label: 'Producto A', value: 3}], emptyLabel: 'Sin datos'}), ''],
    ['ColumnChart', h(ColumnChart, {data: [{key: 'ene', value: 3, label: 'ene'}], periodLabel: 'Mes', valueLabel: 'Pedidos', ariaLabel: 'Pedidos por mes', emptyLabel: 'Sin datos'}), ''],
    // los colores salen del tema con su prefijo de variables: escritos como var(--mui-…) se perdían con un cssVarPrefix propio
    ['ColumnChart con el prefijo de variables del proyecto', h(ColumnChart, {
        data: [{key: 'ene', label: 'ene', sales: 3, returns: 1}], periodLabel: 'Mes', ariaLabel: 'Ventas', emptyLabel: 'Sin datos',
        series: [{key: 'sales', label: 'Ventas'}, {key: 'returns', label: 'Devoluciones'}],
    }), 'var(--acme-palette-info-main)', createTheme({cssVariables: {cssVarPrefix: 'acme'}})],
    ['ErrorPage de versión nueva', h(ErrorPage, {kind: ERROR_PAGE_KIND.newVersion, onRetry: () => {}}), 'Hay una versión nueva'],
    ['StaleBuildBoundary sin error', h(StaleBuildBoundary, {resetKey: '/'}, 'la pantalla'), 'la pantalla'],
    ['SessionsCard con este equipo y otro', h(SessionsCard, {
        sessions: [
            {id: 's1', browser: 'Chrome', platform: 'macOS', startedAt: '2026-10-17T15:00:00Z', network: '187.190.x.x', isCurrent: true},
            {id: 's2', browser: 'Safari', platform: 'iOS', isMobile: true, startedAt: '2026-10-16T09:30:00Z'},
        ],
        onCloseOthers: async () => 1,
    }), 'Este equipo'],
    ['ActivityLog', h(ActivityLog, {events: [{id: 'e1', kind: 'signInFailed', occurredAt: '2026-10-17T15:00:00Z', device: 'Chrome en macOS', network: '187.190.x.x'}]}),
        'Intento de entrar con contraseña equivocada'],
    // un proveedor dentro de otro: lo de adentro escribe en su idioma (el más cercano) y no le cambia el idioma a lo de afuera
    ['ToolkitProvider dentro de otro, en inglés', h(ToolkitProvider, {language: 'en'},
        h(ActivityLog, {events: [{id: 'e1', kind: 'signInFailed', occurredAt: '2026-10-17T15:00:00Z', device: 'Chrome en macOS'}]})), 'Oct 17, 2026'],
    ['TwoStepVerificationCard activa', h(TwoStepVerificationCard, {
        security: {isEnabled: true, enabledAt: '2026-10-01T10:00:00Z', passkeys: [{id: 'p1', name: 'MacBook', createdAt: '2026-10-01T10:00:00Z'}],
            totp: {isEnabled: true, enabledAt: '2026-10-01T10:00:00Z'}, recoveryCodesRemaining: 2},
        onSecurityChange: () => {}, canUsePasskeys: true, actions: {},
    }), 'Le quedan 2 códigos sin usar.'],
    ['SecondStepForm con app y recuperación', h(SecondStepForm, {methods: ['totp', 'recoveryCode'], onSubmitCode: async () => {}, onCancel: () => {}}),
        'Código de su app autenticadora'],
    ['KanbanBoard con tope', h(KanbanBoard, {
        columns: [{id: 'todo', title: 'Por hacer'}, {id: 'doing', title: 'En proceso', limit: 1}],
        cards: [{id: 'c1', columnId: 'doing', title: 'Cerrar el mes'}, {id: 'c2', columnId: 'doing', title: 'Capacitar'}],
        onMove: () => {}, ariaLabel: 'Tablero',
    }), '2 / 1'],
    // la tabla que se ordena: el orden 1..n, el asa con el nombre del renglón y el aviso de la lista
    ['SortableTable con su orden', h(SortableTable, {
        rows: [{id: 'centro', name: 'Centro'}, {id: 'polanco', name: 'Polanco'}], columns: [{field: 'name', headerName: 'Sucursal', flex: 1}],
        onReorder: () => {}, ariaLabel: 'Ruta de reparto', error: 'La primera parada sale de la bodega',
    }), 'Mover «Polanco», posición 2'],
    ['SortableTable vacía', h(SortableTable, {rows: [], columns: [{field: 'name', headerName: 'Sucursal'}], onReorder: () => {}, ariaLabel: 'Ruta'}), 'Sin renglones.'],
    // mover sin arrastrar: «Subir» y «Bajar» en cada renglón, por omisión
    ['SortableTable con «Subir» y «Bajar»', h(SortableTable, {
        rows: [{id: 'centro', name: 'Centro'}, {id: 'polanco', name: 'Polanco'}], columns: [{field: 'name', headerName: 'Sucursal'}], onReorder: () => {}, ariaLabel: 'Ruta',
    }), 'Bajar «Centro»'],
    ['EventCalendar', h(EventCalendar, {events: [], ariaLabel: 'Calendario'}), 'Calendario'],
    ['MessageList', h(MessageList, {messages: [INBOX_MESSAGE], onSelect: () => {}}), 'Entrega del lunes'],
    // el texto del mensaje se pinta como texto: las etiquetas salen escapadas
    ['MessageView con HTML en el texto', h(MessageView, {message: INBOX_MESSAGE}), '&lt;b&gt;etiquetas&lt;/b&gt;'],
    ['InboxLayout', h(InboxLayout, {
        folders: [{id: 'inbox', label: 'Recibidos', unreadCount: 2}], selectedFolderId: 'inbox', onSelectFolder: () => {},
        list: 'la lista', detail: null, isDetailOpen: false, onCloseDetail: () => {},
    }), 'Recibidos'],
    ['SignInScreen sin sesión', withAccount(null, h(SignInScreen, {forgotPasswordPath: '/forgot-password'})), '¿Olvidó su contraseña?'],
    ['ResetPasswordScreen sin clave en la dirección', withAccount(null, h(ResetPasswordScreen, {signInPath: '/sign-in'})), 'El enlace no es válido'],
    ['ProfileScreen con sesión', withAccount(DEMO_SESSION, h(ProfileScreen)), 'Sus datos'],
    // las piezas de Calcita se cambian desde el tema del proyecto, como las de MUI
    ['tema del proyecto: CalcitaStatusChip root y dot', h(StatusChip, {dictionary: ORDER_STATUS, value: 'pending'}), 'rgb(1, 2, 3)', PROJECT_STYLED_THEME],
    ['tema del proyecto: CalcitaStatusChip dot', h(StatusChip, {dictionary: ORDER_STATUS, value: 'pending'}), 'border-radius:2px', PROJECT_STYLED_THEME],
    ['tema del proyecto: CalcitaStatusChip defaultProps', h(StatusChip, {dictionary: ORDER_STATUS, value: 'pending'}), 'MuiChip-root', PROJECT_DEFAULT_PROPS_THEME],
    ['tema del proyecto: CalcitaSegmentedControl', h(SegmentedControl, {options: [{value: 'a', label: 'Uno'}, {value: 'b', label: 'Dos'}], value: 'a', onChange: () => {}, ariaLabel: 'Vista'}), 'gap:13px', PROJECT_STYLED_THEME],
    ['tema del proyecto: CalcitaFormSection card', h(FormSection, {title: 'Contacto'}, h(TextInput, {label: 'Nombre', value: '', onChange: () => {}})), 'border-radius:3px', PROJECT_STYLED_THEME],
    ['tema del proyecto: CalcitaFormSection title', h(FormSection, {title: 'Contacto'}, h(TextInput, {label: 'Nombre', value: '', onChange: () => {}})), 'rgb(4, 5, 6)', PROJECT_STYLED_THEME],
    ['tema del proyecto: CalcitaFormRow label', h(FormSection, {title: 'Contacto'}, h(TextInput, {label: 'Nombre', value: '', onChange: () => {}})), 'rgb(7, 8, 9)', PROJECT_STYLED_THEME],
    ['tema del proyecto: CalcitaMetricCard root (número como en MUI: 5 px)', h(MetricCard, {label: 'Pedidos', value: '1,200'}), 'border-radius:5px', PROJECT_STYLED_THEME],
    ['tema del proyecto: CalcitaMetricCard value', h(MetricCard, {label: 'Pedidos', value: '1,200'}), 'rgb(10, 11, 12)', PROJECT_STYLED_THEME],
    ['tema del proyecto: CalcitaAppLayout bar', h(AppLayout, {brandName: 'Mi app', menuItems: MENU_ITEMS}, 'contenido'), 'rgb(13, 14, 15)', PROJECT_STYLED_THEME],
    ['tema del proyecto: CalcitaSectionCard title y defaultProps', h(SectionCard, {}, 'contenido'), 'Título del tema', PROJECT_STYLED_THEME],
    ['tema del proyecto: CalcitaSectionCard title color', h(SectionCard, {}, 'contenido'), 'rgb(16, 17, 18)', PROJECT_STYLED_THEME],
    // el logo ancho con una imagen para cada modo: se pintan las dos
    // un nombre largo del menú baja de renglón en lugar de cortarse con «…»
    ['AppLayout con nombres del menú que bajan de renglón', h(AppLayout, {brandName: 'Mi app', menuItems: MENU_ITEMS, menuLabelOverflow: MENU_LABEL_OVERFLOW.wrap}, 'contenido'), 'overflow-wrap:anywhere'],
    // una parte propia que reemplaza un Stack no recibe su acomodo (spacing, direction): un div lo pintaba como atributo y
    // React avisaba; lo que la pantalla pone en slotProps sí le llega
    ['parte propia sin el acomodo de Stack', h(ErrorPage, {kind: ERROR_PAGE_KIND.notFound, slots: {actions: StackLayoutProbe}}), 'data-stack-layout="none"'],
    ['parte propia con lo de su slotProps', h(ErrorPage, {kind: ERROR_PAGE_KIND.notFound, slots: {actions: StackLayoutProbe}, slotProps: {actions: {spacing: 3}}}), 'data-stack-layout="spacing"'],
    ['AppLayout con wordmark para cada modo', h(AppLayout, {brandName: 'Mi app', menuItems: MENU_ITEMS, wordmark: {light: h('img', {src: '/logo-color.svg', alt: ''}), dark: h('img', {src: '/logo-blanco.svg', alt: ''})}}, 'contenido'), '/logo-blanco.svg'],
    ['GroupedTimeline', h(GroupedTimeline, {groups: [{key: 'g', title: 'Intento 1', items: [{key: 'e', title: 'Pedido creado', timestamp: '5 ene 2027 · 10:00'}]}]}), 'Pedido creado'],
    // /date-pickers: cada valor viaja en texto y se pinta en el idioma y la zona del proveedor
    // vacía y antes que ninguna con valor: el selector pide las zonas de dayjs aunque no haya valor (tumbaba la pantalla)
    ['DateTimeInput vacío', h(DateTimeInput, {label: 'Posponer hasta', value: '', onChange: () => {}}), 'Posponer hasta'],
    ['DateInput', h(DateInput, {label: 'Fecha de entrega', value: '2026-11-01', onChange: () => {}}), 'Fecha de entrega'],
    ['DateTimeInput rotula su zona', h(DateTimeInput, {label: 'Posponer hasta', value: '2026-11-01T18:30:00Z', onChange: () => {}, timeZone: 'America/Mexico_City'}), 'Hora estándar central'],
    ['TimeInput', h(TimeInput, {label: 'Hora de inicio', value: '09:30', onChange: () => {}, minutesStep: 30}), 'Hora de inicio'],
    ['MonthInput con el nombre del mes', h(MonthInput, {label: 'Mes del reporte', value: '2026-11', onChange: () => {}}), 'noviembre'],
    // el formato que pasa la pantalla gana al de la casa (antes el de la casa lo pisaba): el mes en letras no deja dudas
    ['DateInput con el formato de la pantalla', h(DateInput, {label: 'Vigencia', value: '2029-07-16', onChange: () => {}, pickerProps: {format: 'DD/MMM/YYYY'}}), '>jul<'],
    ['TimeInput con el reloj de la pantalla', h(TimeInput, {label: 'Hora de inicio', value: '15:30', onChange: () => {}, pickerProps: {format: 'hh:mm a', ampm: true}}), '>03<'],
    // el campo vacío enseña el mismo formato (MUI X escribía cuatro M para todo mes en letras)
    ['DateInput vacío con el mes en tres letras', h(DateInput, {label: 'Vigencia', value: '', onChange: () => {}, format: 'DD/MMM/YYYY'}), '>MMM<'],
    ['DateInput con format con nombre', h(DateInput, {label: 'Vigencia', value: '2029-07-16', onChange: () => {}, format: 'DD/MMM/YYYY'}), '>jul<'],
    // lo obligatorio a la vista: el asterisco en la etiqueta (antes no salía en ninguno y 16 campos avisaban que no conocían required)
    ['TextInput obligatorio con su asterisco', h(TextInput, {label: 'Razón social', value: '', onChange: () => {}, required: true}), 'data-required="true"'],
    // el asterisco va en el estilo: la etiqueta dice lo mismo que antes (así la encuentran las pruebas y el lector de pantalla)
    ['la etiqueta obligatoria sigue diciendo lo mismo', h(TextInput, {label: 'Razón social', value: '', onChange: () => {}, required: true}), '>Razón social</label>'],
    ['el asterisco no se lee en voz alta', h(TextInput, {label: 'Razón social', value: '', onChange: () => {}, required: true}), 'content:"*"/""'],
    ['DateInput obligatorio con su asterisco', h(DateInput, {label: 'Vigencia', value: '', onChange: () => {}, required: true}), 'data-required="true"'],
    ['CheckboxGroupInput obligatorio con su asterisco', h(CheckboxGroupInput, {label: 'Avisos por', value: [], onChange: () => {}, required: true,
        options: [{value: 'email', label: 'Correo'}]}), 'data-required="true"'],
    ['renglón obligatorio con su asterisco', h(FormSection, {title: 'Empresa'}, h(NumberInput, {label: 'Empleados', value: '', onChange: () => {}, required: true})), 'data-required="true"'],
    ['formik con requiredFromSchema: el asterisco sale del esquema', h(ToolkitProvider, {requiredFromSchema: true}, h(Formik, {
        initialValues: {company: ''}, validationSchema: Yup.object({company: Yup.string().required()}), onSubmit: () => {},
    }, h(FormTextField, {name: 'company', label: 'Razón social'}))), 'data-required="true"'],
    ['FormSection con la etiqueta arriba en el teléfono', h(FormSection, {title: 'Contacto', labelPlacement: FORM_LABEL_PLACEMENT.topOnPhone},
        h(TextInput, {label: 'Correo adicional (notificaciones)', value: '', onChange: () => {}})), 'align-items:stretch'],
    ['WizardLayout sin «Anterior» en el primer paso', h(WizardLayout, {
        steps: [{key: 'a', label: 'Datos', content: 'uno'}, {key: 'b', label: 'Fin', content: 'dos'}], activeIndex: 0, hideBackOnFirstStep: true,
        onBack: () => {}, onNext: () => {}, submitButton: 'Enviar',
    }), 'Siguiente'],
    ['WizardLayout con un motivo para no avanzar: «Siguiente» apagado pero alcanzable', h(WizardLayout, {
        steps: [{key: 'a', label: 'Documentos', content: 'uno'}, {key: 'b', label: 'Fin', content: 'dos'}], activeIndex: 0,
        nextDisabledReason: 'Faltan 2 documentos', onBack: () => {}, onNext: () => {}, submitButton: 'Enviar',
    }), 'aria-disabled="true"'],
    ['FormSection con la columna de etiquetas en auto', h(FormSection, {title: 'Expediente', labelWidth: FORM_LABEL_WIDTH.auto},
        h(TextInput, {label: 'Identificación oficial vigente del representante legal', value: '', onChange: () => {}})), 'flex:1 1 auto'],
    ['FormSection con su sx', h(FormSection, {title: 'Expediente', sx: {maxWidth: 777}},
        h(TextInput, {label: 'Nombre', value: '', onChange: () => {}})), 'max-width:777px'],
    ['FormSection con la receta de los campos en tabla (desde la raíz)', h(FormSection, {...TABLE_CELL_FIELD_LAYOUT},
        h(TextInput, {label: 'Monto', value: '', onChange: () => {}})), 'calcita-form-row'],
    ['FormSection con labelWidth 0: la etiqueta solo para el lector', h(FormSection, {labelWidth: 0},
        h(TextInput, {label: 'Fecha de pago', value: '', onChange: () => {}})), 'clip:rect(0 0 0 0)'],
    ['SectionCard con el título afuera', h(SectionCard, {title: 'Quién lo recibe', titlePlacement: SECTION_TITLE_PLACEMENT.outside}, 'contenido'), 'CalcitaSectionCard-card'],
    ['FormRepeatingFields de react-hook-form como tabla', h(HookTableForm), 'Nombre del contacto'],
    ['RepeatingFields como tabla: un campo por columna', h(RepeatingFields, {
        layout: REPEATING_LAYOUT.table, tableColumns: [{key: 'name', header: 'Nombre'}, {key: 'amount', header: 'Monto', width: 120}],
        rowKeys: ['a'], onAdd: () => {}, onRemove: () => {}, onClear: () => {},
        renderRow: () => h(Fragment, null, h(TextInput, {label: 'Nombre', value: 'Ana', onChange: () => {}}), h(NumberInput, {label: 'Monto', value: '10', onChange: () => {}})),
    }), 'CalcitaRepeatingFields-table'],
    ['NumberInput de solo lectura con su placeholder y su sx', h(NumberInput, {label: 'Disponible', value: '', onChange: () => {}, readOnly: true, placeholder: '0.00', sx: {maxWidth: 333}}),
        'max-width:333px'],
    ['Toaster en otra esquina y con lo de sonner', h(Toaster, {position: TOASTER_POSITION.bottomCenter, duration: 6000}), 'aria-live'],
];

// los avisos de Calcita (una opción que una pieza no conoce): ningún caso debe dar uno, porque cada caso usa las opciones como
// las documenta la pieza
const CALCITA_WARNING_PREFIX = 'Calcita · ';
const calcitaWarnings = [];
const originalWarn = console.warn;
console.warn = (message, ...rest) => {
    if (typeof message === 'string' && message.startsWith(CALCITA_WARNING_PREFIX)) {
        calcitaWarnings.push(message);
        return;
    }
    originalWarn(message, ...rest);
};

const defaultTheme = createTheme();
let failures = 0;
for (const [name, element, expectedText, caseTheme = defaultTheme] of CASES) {
    try {
        const warningsBefore = calcitaWarnings.length;
        const html = renderToString(h(ThemeProvider, {theme: caseTheme}, h(ToolkitProvider, {appName: 'Tienda', texts: PROJECT_TEXTS, timeZone: 'America/Mexico_City'}, element)));
        if (expectedText && !html.includes(expectedText)) {
            failures += 1;
            console.log(`FALLA  ${name}: no sale «${expectedText}»`);
            continue;
        }
        if (calcitaWarnings.length > warningsBefore) {
            failures += 1;
            console.log(`FALLA  ${name}: ${calcitaWarnings.slice(warningsBefore).join(' | ')}`);
            continue;
        }
        console.log(`OK     ${name}`);
    } catch (error) {
        failures += 1;
        console.log(`TRUENA ${name}: ${error.message.split('\n')[0]}`);
    }
}

// lo de antes, igual por omisión: sin requiredFromSchema el esquema no pone asterisco, sin labelPlacement no hay renglón
// apilado y sin hideBackOnFirstStep «Anterior» sale apagado en el primer paso
{
    const htmlOf = (element) => renderToString(h(ThemeProvider, {theme: defaultTheme}, h(ToolkitProvider, {texts: PROJECT_TEXTS}, element)));
    const schemaForm = (requiredFromSchema) => h(ToolkitProvider, {requiredFromSchema}, h(Formik, {
        initialValues: {company: '', rfc: ''}, validationSchema: Yup.object({company: Yup.string().required(), rfc: Yup.string()}), onSubmit: () => {},
    }, h('div', null, h(FormTextField, {name: 'company', label: 'Razón social'}), h(FormTextField, {name: 'rfc', label: 'RFC'}), h(FormTextField, {name: 'rfc', label: 'RFC pedido', required: true}))));
    // el Formik importado directo de 'formik' no comparte su esquema: la pantalla lo da con FormSchemaProvider
    const companySchema = Yup.object({company: Yup.string().required()});
    const baseFormikForm = (withProvider) => h(ToolkitProvider, {requiredFromSchema: true}, h(FormikBase, {initialValues: {company: ''}, validationSchema: companySchema, onSubmit: () => {}},
        withProvider ? h(FormSchemaProvider, {schema: companySchema}, h(FormTextField, {name: 'company', label: 'Razón social'})) : h(FormTextField, {name: 'company', label: 'Razón social'})));
    const wizardOf = (extra) => h(WizardLayout, {
        steps: [{key: 'a', label: 'Datos', content: 'uno'}, {key: 'b', label: 'Fin', content: 'dos'}], activeIndex: 0,
        onBack: () => {}, onNext: () => {}, submitButton: 'Enviar', ...extra,
    });
    const asterisksOf = (html) => html.split('data-required="true"').length - 1;
    const checks = [
        ['sin requiredFromSchema, solo el que la pantalla marca', asterisksOf(htmlOf(schemaForm(false))) === 1],
        ['con requiredFromSchema, el del esquema y el que marca la pantalla', asterisksOf(htmlOf(schemaForm(true))) === 2],
        ['el Formik de formik solo, sin FormSchemaProvider: sin asterisco', asterisksOf(htmlOf(baseFormikForm(false))) === 0],
        ['el Formik de formik con FormSchemaProvider: con asterisco', asterisksOf(htmlOf(baseFormikForm(true))) === 1],
        ['FormSection de siempre sin la etiqueta apilada', !htmlOf(h(FormSection, {title: 'Contacto'}, h(TextInput, {label: 'Nombre', value: '', onChange: () => {}}))).includes('align-items:stretch')],
        ['FormSection de siempre con su tarjeta', htmlOf(h(FormSection, {title: 'Contacto'}, h(TextInput, {label: 'Nombre', value: '', onChange: () => {}}))).includes('MuiPaper-root')],
        ['FormSection sin tarjeta: sin lienzo', !htmlOf(h(FormSection, {variant: FORM_SECTION_VARIANT.bare}, h(TextInput, {label: 'Nombre', value: '', onChange: () => {}}))).includes('MuiPaper-root')],
        ['SectionCard de siempre: sin parte card, el título adentro', !htmlOf(h(SectionCard, {title: 'Resumen'}, 'contenido')).includes('CalcitaSectionCard-card')],
        ['WizardLayout de siempre con «Anterior» apagado', htmlOf(wizardOf({})).includes('Anterior')],
        ['WizardLayout con hideBackOnFirstStep sin «Anterior»', !htmlOf(wizardOf({hideBackOnFirstStep: true})).includes('Anterior')],
        ['WizardLayout con hideBackOnFirstStep: «Anterior» de vuelta en el segundo paso', htmlOf(wizardOf({hideBackOnFirstStep: true, activeIndex: 1})).includes('Anterior')],
        // el ícono de un Tag sin color toma el color de su letra (MUI le ponía un gris fijo que se perdía en oscuro); uno con su
        // propio color se respeta
        ['Tag con ícono: el ícono va del color de su letra', htmlOf(h(Tag, {label: 'Envío gratis', icon: h('svg')})).includes('MuiChip-icon{color:inherit')],
        ['Tag con ícono de color propio: se respeta', !htmlOf(h(Tag, {label: 'Verificado', icon: h('svg', {color: 'success'})})).includes('MuiChip-icon{color:inherit')],
        // la nota del campo de fecha y hora: con texto, una frase como siempre; con un elemento, a su lado y sin «[object Object]»
        ['DateTimeInput con nota de texto: igual que siempre', htmlOf(h(DateTimeInput, {label: 'Cierre', value: '', onChange: () => {}, helperText: 'Mueve el grupo', timeZoneLabel: 'Hora del centro'})).includes('Mueve el grupo · Hora del centro')],
        ['DateTimeInput con nota en un elemento: con la zona al lado, sin [object Object]', (() => {
            const html = htmlOf(h(DateTimeInput, {label: 'Cierre', value: '', onChange: () => {}, helperText: h('span', {'data-warning': 'yes'}, 'Mueve el grupo'), timeZoneLabel: 'Hora del centro'}));
            return html.includes('<span data-warning="yes">Mueve el grupo</span>') && html.includes('Hora del centro') && !html.includes('[object Object]');
        })()],
        ['SortableTable con moveButtons={false} sin «Subir» ni «Bajar»', !htmlOf(h(SortableTable, {
            rows: [{id: 'centro', name: 'Centro'}], columns: [{field: 'name', headerName: 'Sucursal'}], onReorder: () => {}, ariaLabel: 'Ruta', moveButtons: false,
        })).includes('Bajar «Centro»')],
    ];
    for (const [name, isFine] of checks) {
        if (!isFine) {
            failures += 1;
        }
        console.log(`${isFine ? 'OK    ' : 'FALLA '} ${name}`);
    }
}

// los botones del asistente arriba, abajo o en los dos lados (actionsPlacement). De fábrica, una sola botonera abajo y sin
// grupo, como antes; con both, dos grupos con su nombre, cada «Siguiente» apagado con SU motivo (ningún id repetido) y el
// aviso del servidor una sola vez, junto a los de abajo
{
    const htmlOf = (element) => renderToString(h(ThemeProvider, {theme: defaultTheme}, h(ToolkitProvider, {}, element)));
    const wizardOf = (extra) => htmlOf(h(WizardLayout, {
        steps: [{key: 'a', label: 'Datos', content: 'CAMPOS-DEL-PASO'}, {key: 'b', label: 'Fin', content: 'CAMPOS-DEL-PASO'}], activeIndex: 0,
        onBack: () => {}, onNext: () => {}, submitButton: 'Enviar', ...extra,
    }));
    const countOf = (html, text) => html.split(text).length - 1;
    const idsOf = (html) => [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    const describedByOf = (html) => [...html.matchAll(/aria-describedby="([^"]+)"/g)].map((match) => match[1]);
    const hasRepeatedIds = (html) => new Set(idsOf(html)).size !== idsOf(html).length;
    // en orden: lo primero va antes que lo segundo, y así
    const isInOrder = (html, ...texts) => texts.every((text, index) => index === 0 || html.indexOf(texts[index - 1]) < html.indexOf(text));
    const BLOCKED = {nextDisabledReason: 'Faltan 2 documentos'};
    const LAST_STEP_WITH_ALERT = {activeIndex: 1, problemAlert: h('div', {role: 'alert'}, 'AVISO-DEL-SERVIDOR')};
    const TOP = 'aria-label="Botones del paso, arriba"';
    const BOTTOM = 'aria-label="Botones del paso, abajo"';
    const checks = [
        ['WizardLayout de siempre: una botonera, sin grupo', countOf(wizardOf({}), 'Siguiente') === 1 && !wizardOf({}).includes('role="group"')],
        ['WizardLayout con un valor que no es del diccionario: abajo, como antes', isInOrder(wizardOf({actionsPlacement: 'middle'}), 'CAMPOS-DEL-PASO', 'Siguiente')],
        ['WizardLayout both: dos «Siguiente», arriba y abajo de los campos', (() => {
            const html = wizardOf({actionsPlacement: WIZARD_ACTIONS_PLACEMENT.both});
            return countOf(html, 'Siguiente') === 2 && countOf(html, 'role="group"') === 2 && isInOrder(html, TOP, 'CAMPOS-DEL-PASO', BOTTOM);
        })()],
        ['WizardLayout both con motivo: cada «Siguiente» apunta a su motivo y ningún id se repite', (() => {
            const html = wizardOf({actionsPlacement: WIZARD_ACTIONS_PLACEMENT.both, ...BLOCKED});
            const describedBy = describedByOf(html);
            return !hasRepeatedIds(html) && describedBy.length === 2 && describedBy[0] !== describedBy[1]
                && describedBy.every((id) => idsOf(html).includes(id)) && countOf(html, '>Faltan 2 documentos<') === 2
                && isInOrder(html, TOP, 'Faltan 2 documentos', 'CAMPOS-DEL-PASO', BOTTOM);
        })()],
        ['WizardLayout top: una botonera, antes de los campos', (() => {
            const html = wizardOf({actionsPlacement: WIZARD_ACTIONS_PLACEMENT.top});
            return countOf(html, 'Siguiente') === 1 && !html.includes('role="group"') && isInOrder(html, 'Siguiente', 'CAMPOS-DEL-PASO');
        })()],
        ['WizardLayout both en el último paso: el aviso del servidor una vez, junto a los de abajo', (() => {
            const html = wizardOf({actionsPlacement: WIZARD_ACTIONS_PLACEMENT.both, ...LAST_STEP_WITH_ALERT});
            return countOf(html, 'AVISO-DEL-SERVIDOR') === 1 && isInOrder(html, TOP, 'CAMPOS-DEL-PASO', 'AVISO-DEL-SERVIDOR', BOTTOM);
        })()],
        ['WizardLayout top en el último paso: el aviso arriba de los botones', (() => {
            const html = wizardOf({actionsPlacement: WIZARD_ACTIONS_PLACEMENT.top, ...LAST_STEP_WITH_ALERT});
            return countOf(html, 'AVISO-DEL-SERVIDOR') === 1 && isInOrder(html, 'AVISO-DEL-SERVIDOR', 'Enviar', 'CAMPOS-DEL-PASO');
        })()],
        ['WizardLayout vertical both: los de arriba dentro del paso, antes de sus campos', (() => {
            const html = wizardOf({actionsPlacement: WIZARD_ACTIONS_PLACEMENT.both, orientation: WIZARD_ORIENTATION.vertical});
            return countOf(html, 'Siguiente') === 2 && isInOrder(html, 'Datos', TOP, 'CAMPOS-DEL-PASO', BOTTOM, 'Fin');
        })()],
        ['FormWizard de formik pasa actionsPlacement', countOf(htmlOf(h(Formik, {initialValues: {email: ''}, onSubmit: () => {}}, () => h(FormWizard, {
            submitLabel: 'Enviar', actionsPlacement: WIZARD_ACTIONS_PLACEMENT.both, steps: [{key: 'a', label: 'Datos', content: 'uno'}, {key: 'b', label: 'Fin', content: 'dos'}],
        }))), 'Siguiente') === 2],
    ];
    for (const [name, isFine] of checks) {
        if (!isFine) {
            failures += 1;
        }
        console.log(`${isFine ? 'OK    ' : 'FALLA '} ${name}`);
    }
}

// cada campo de la casa entiende required: su asterisco y ningún aviso de «no conoce la opción» (antes 16 lo avisaban)
{
    const noop = () => {};
    const requiredFields = [
        ['TextInput', h(TextInput, {label: 'Razón social', value: '', onChange: noop, required: true})],
        ['NumberInput', h(NumberInput, {label: 'Importe', value: '', onChange: noop, required: true})],
        ['SelectInput', h(MultiSelectInput, {label: 'Plazo', value: '', onChange: noop, options: [{value: '12', label: '12 meses'}], required: true})],
        ['CatalogInput', h(CatalogInput, {label: 'Estado', value: '', onChange: noop, options: [{code: 'JAL', label: 'Jalisco'}], required: true})],
        ['ColorInput', h(ColorInput, {label: 'Color', value: '', onChange: noop, required: true})],
        ['CheckboxGroupInput', h(CheckboxGroupInput, {label: 'Avisos', value: [], onChange: noop, options: [{value: 'email', label: 'Correo'}], required: true})],
        ['TransferListInput', h(TransferListInput, {label: 'Sucursales', value: [], onChange: noop, options: [{value: 'a', label: 'Centro'}], required: true})],
        ['MaskedInput', h(MaskedInput, {label: 'Teléfono', mask: INPUT_MASK.phone, value: '', onChange: noop, required: true})],
        ['DateInput', h(DateInput, {label: 'Vigencia', value: '', onChange: noop, required: true})],
        ['DateTimeInput', h(DateTimeInput, {label: 'Posponer hasta', value: '', onChange: noop, required: true})],
        ['TimeInput', h(TimeInput, {label: 'Hora', value: '', onChange: noop, required: true})],
        ['MonthInput', h(MonthInput, {label: 'Mes', value: '', onChange: noop, required: true})],
        ['FileInput', h(FileInput, {label: 'Constancia', value: null, onChange: noop, required: true})],
        ['FileUploadInput', h(FileUploadInput, {label: 'Identificación', value: '', onChange: noop, upload: async () => ({id: 'file-1'}), required: true})],
        ['ImageInput', h(ImageInput, {label: 'Foto', value: null, onChange: noop, required: true})],
        ['AttachmentsInput', h(AttachmentsInput, {label: 'Adjuntos', value: [], onChange: noop, required: true})],
        ['RichTextEditor', h(RichTextEditor, {label: 'Notas', value: '', onChange: noop, required: true})],
    ];
    const missing = [];
    for (const [fieldName, element] of requiredFields) {
        const warningsBefore = calcitaWarnings.length;
        const html = renderToString(h(ThemeProvider, {theme: defaultTheme}, h(ToolkitProvider, {texts: PROJECT_TEXTS}, element)));
        if (!html.includes('data-required="true"') || !html.includes('content:"*"') || calcitaWarnings.length > warningsBefore) {
            missing.push(`${fieldName}${calcitaWarnings.length > warningsBefore ? ` (${calcitaWarnings.slice(warningsBefore).join(' | ')})` : ' (sin asterisco)'}`);
        }
    }
    if (missing.length) {
        failures += 1;
    }
    console.log(`${missing.length ? 'FALLA ' : 'OK    '} los ${requiredFields.length} campos con required: asterisco y sin aviso${missing.length ? ` · ${missing.join(', ')}` : ''}`);
}

// los slots de una pieza son SOLO suyos: una tarjeta dentro de otra pinta sus títulos de siempre (el propio sale una vez)
{
    const nestedHtml = renderToString(h(ThemeProvider, {theme: defaultTheme}, h(ToolkitProvider, {texts: PROJECT_TEXTS}, h(RecordCard, {
        title: 'Afuera', slots: {titles: ({children}) => h('div', {'data-titulos-afuera': 'sí'}, children)},
    }, h(RecordCard, {title: 'Adentro'})))));
    const ownTitlesCount = nestedHtml.split('data-titulos-afuera').length - 1;
    if (ownTitlesCount === 1 && nestedHtml.includes('Adentro')) {
        console.log('OK     la tarjeta de adentro no toma los slots de la de afuera');
    } else {
        failures += 1;
        console.log(`FALLA  la tarjeta de adentro tomó los slots de la de afuera (${ownTitlesCount} veces)`);
    }
}

// cada pieza que pinta algo recibe sx (los estilos de la pantalla, como en MUI) y lo pinta: cada caso de arriba otra vez, con
// un sx que solo esta prueba usa. Sin aviso de «no conoce la opción» y con el estilo en el HTML. Antes 86 no lo recibían (casi
// todas lo avisaban y lo tiraban): la pantalla terminaba pisando clases internas o envolviendo la pieza en una caja
{
    const SX_MARK = 'outline-offset:7.31px';
    // las que no pintan una caja propia: proveedores, permisos, texto suelto, la tabla del servidor (sin caja alrededor: su
    // cuadrícula tiene gridSx) y los ajustes de apariencia (son secciones sueltas dentro del menú)
    const WITHOUT_SX = new Set(['ToolkitProvider', 'ComponentTexts', 'Can', 'RequireAccess', 'AccountProvider', 'FormSchemaProvider', 'Formik',
        'DictionaryText', 'DocumentTitle', 'MarkedText', 'StaleBuildBoundary', 'GlassLensFilter', 'AppearanceSettings', 'ServerTable', 'AuditTrailTable',
        // el Toaster es el de sonner (se cambia con style y className) y los otros dos son de esta prueba o de nuqs
        'Toaster', 'NuqsTestingAdapter', 'HookTableForm']);
    const checkedPieces = new Set();
    const problems = [];
    for (const [, element, , caseTheme = defaultTheme] of CASES) {
        const pieceName = typeof element?.type === 'function' ? (element.type.displayName ?? element.type.name) : null;
        if (!pieceName || WITHOUT_SX.has(pieceName) || element.props.sx !== undefined || checkedPieces.has(pieceName)) {
            continue;
        }
        checkedPieces.add(pieceName);
        const warningsBefore = calcitaWarnings.length;
        let html = '';
        try {
            html = renderToString(h(ThemeProvider, {theme: caseTheme}, h(ToolkitProvider, {appName: 'Tienda', texts: PROJECT_TEXTS, timeZone: 'America/Mexico_City'},
                cloneElement(element, {sx: {outlineOffset: '7.31px'}}))));
        } catch (error) {
            problems.push(`${pieceName} (truena: ${error.message.split('\n')[0]})`);
            continue;
        }
        if (calcitaWarnings.length > warningsBefore) {
            problems.push(`${pieceName} (${calcitaWarnings.slice(warningsBefore).join(' | ')})`);
        // un diálogo cerrado (o abierto: su portal no se pinta en el servidor) no deja HTML; ahí basta con que no avise
        } else if (html !== '' && !html.includes(SX_MARK)) {
            problems.push(`${pieceName} (no pinta el sx)`);
        }
    }
    if (problems.length) {
        failures += 1;
    }
    console.log(`${problems.length ? 'FALLA ' : 'OK    '} sx en las ${checkedPieces.size} piezas de los casos${problems.length ? ` · ${problems.join(', ')}` : ''}`);
}

// una opción que la pieza no conoce se avisa también desde dist/ (el build deja process.env.NODE_ENV para el empaquetador de
// la app: Vite o Next lo cambian por su valor y en producción el aviso desaparece)
const warningsBeforeUnknown = calcitaWarnings.length;
renderToString(h(ThemeProvider, {theme: defaultTheme}, h(MetricCard, {label: 'Pedidos', value: '1', countNoun: 'pedido'})));
const unknownWarning = calcitaWarnings.slice(warningsBeforeUnknown).join(' | ');
if (unknownWarning.includes('MetricCard no conoce la opción «countNoun»')) {
    console.log('OK     avisa la opción que una pieza no conoce');
} else {
    failures += 1;
    console.log(`FALLA  opción desconocida: se esperaba el aviso de countNoun y salió «${unknownWarning}»`);
}

// las sesiones son una lista válida: un <li> nunca dentro de otro (cada renglón era otro <li> adentro del de la lista)
const sessionsHtml = renderToString(h(ThemeProvider, {theme: defaultTheme}, h(SessionsCard, {
    sessions: [{id: 's1', browser: 'Chrome', platform: 'macOS', startedAt: '2026-10-17T15:00:00Z', isCurrent: true},
        {id: 's2', browser: 'Safari', platform: 'iOS', startedAt: '2026-10-16T09:30:00Z'}],
    onCloseOthers: async () => 1,
})));
if (/<li[^>]*>(?:(?!<\/li>)[\s\S])*?<li/.test(sessionsHtml)) {
    failures += 1;
    console.log('FALLA  SessionsCard: un <li> dentro de otro');
} else {
    console.log('OK     SessionsCard sin <li> dentro de otro');
}

// los formatos sin componente usan la configuración del proveedor de la raíz: zona de México, pesos y español (el de adentro,
// en inglés, ya no se la cambia)
const looseFormats = `${formatDate('2027-01-05T18:00:00Z')} · ${formatCurrency(1234.5)}`;
if (looseFormats === '5 ene 2027 · $1,234.50') {
    console.log(`OK     formatos sueltos con el de la raíz: ${looseFormats}`);
} else {
    failures += 1;
    console.log(`FALLA  formatos sueltos: salió «${looseFormats}» y se esperaba «5 ene 2027 · $1,234.50»`);
}
// el paginador de MUI suelto (TablePagination debajo de unas tarjetas) habla el idioma de la app sin que la pantalla le pase
// nada: se lo pone ToolkitProvider, con el total como lo escribe la app («1,382»). Lo que le pase la pantalla o le ponga el
// tema gana, y los demás valores por omisión del tema se quedan (también con el proveedor por fuera del tema)
const paginationOf = (props) => h(TablePagination, {component: 'div', count: 1382, page: 0, rowsPerPage: 25, onPageChange: () => {}, ...props});
const inTheme = (theme, element) => renderToString(h(ThemeProvider, {theme}, element));
const PAGINATION_CASES = [
    ['TablePagination en español sin pasarle nada', () => inTheme(defaultTheme, h(ToolkitProvider, {}, paginationOf())),
        ['Filas por página:', '1–25 de 1,382', 'aria-label="Ir a la página siguiente"']],
    ['TablePagination en inglés', () => inTheme(defaultTheme, h(ToolkitProvider, {language: 'en'}, paginationOf())),
        ['Rows per page:', '1–25 of 1,382', 'aria-label="Go to next page"']],
    ['TablePagination sin ThemeProvider', () => renderToString(h(ToolkitProvider, {}, paginationOf())), ['Filas por página:', '1–25 de 1,382']],
    ['TablePagination con createToolkitTheme (variables CSS)', () => inTheme(createToolkitTheme(), h(ToolkitProvider, {}, paginationOf())),
        ['Filas por página:', '1–25 de 1,382']],
    ['TablePagination con un proveedor en inglés dentro del de español', () => inTheme(defaultTheme, h(ToolkitProvider, {},
        h(ToolkitProvider, {language: 'en'}, paginationOf()))), ['Rows per page:', '1–25 of 1,382']],
    ['TablePagination: lo que le pasa la pantalla gana', () => inTheme(defaultTheme, h(ToolkitProvider, {},
        paginationOf({labelRowsPerPage: 'Clientes por página:'}))), ['Clientes por página:', '1–25 de 1,382']],
    ['TablePagination: lo que le pone el tema gana', () => inTheme(createTheme({components: {MuiTablePagination: {defaultProps: {labelRowsPerPage: 'Pedidos por página:'}}}}),
        h(ToolkitProvider, {}, paginationOf())), ['Pedidos por página:', '1–25 de 1,382']],
    ['TablePagination: los textos del proyecto ganan', () => inTheme(defaultTheme, h(ToolkitProvider, {texts: {es: {table: {pagination: {rowsPerPage: 'Facturas por página:'}}}}},
        paginationOf())), ['Facturas por página:']],
    ['el tema de la app conserva sus valores por omisión', () => inTheme(createToolkitTheme(), h(ToolkitProvider, {}, h(Button, {}, 'Guardar'))),
        ['MuiButton-disableElevation']],
    ['con el proveedor por fuera del tema, el tema de la app sigue igual', () => renderToString(h(ToolkitProvider, {},
        h(ThemeProvider, {theme: createTheme({components: {MuiButton: {defaultProps: {variant: 'contained'}}}})}, h(Button, {}, 'Guardar')))),
        ['MuiButton-contained']],
];
for (const [name, renderCase, expectedTexts] of PAGINATION_CASES) {
    try {
        const html = renderCase();
        const missing = expectedTexts.filter((expectedText) => !html.includes(expectedText));
        if (missing.length > 0) {
            failures += 1;
            console.log(`FALLA  ${name}: no sale «${missing.join('», «')}»`);
        } else {
            console.log(`OK     ${name}`);
        }
    } catch (error) {
        failures += 1;
        console.log(`TRUENA ${name}: ${error.message.split('\n')[0]}`);
    }
}
// el dayjs con zonas sale por /date-pickers (antes existía y no salía): un instante armado a mano en otra zona, desde dist/
const groupDeadline = zonedDayjs().tz('2026-11-23 18:00', 'America/Mexico_City').utc().format(INSTANT_FORMAT);
if (groupDeadline === '2026-11-24T00:00:00Z') {
    console.log(`OK     zonedDayjs sale de /date-pickers: las 18:00 en México son ${groupDeadline}`);
} else {
    failures += 1;
    console.log(`FALLA  zonedDayjs: salió «${groupDeadline}» y se esperaba «2026-11-24T00:00:00Z»`);
}
process.exitCode = failures === 0 ? 0 : 1;
console.log(failures === 0 ? 'todo pinta' : `${failures} con problema`);
