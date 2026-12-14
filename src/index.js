// La puerta principal del paquete: lo que casi todo proyecto usa y solo pide MUI, xstate y sonner.
//
// Lo que necesita otras librerías va en su propia puerta, para que un proyecto instale solo lo que usa:
//   @stackcraftmx/calcita/table         la tabla de servidor (MUI X DataGrid, nuqs)
//   @stackcraftmx/calcita/forms         campos, formulario por pasos y validación (pide formik y yup)
//   @stackcraftmx/calcita/charts        gráficas de barras y columnas (recharts)
//   @stackcraftmx/calcita/timeline      línea de tiempo por grupos (@mui/lab)
//   @stackcraftmx/calcita/excel         el reporte en Excel y CSV (exceljs, que se le pasa al llamarlo)
//   @stackcraftmx/calcita/react-router  el adaptador de navegación para react-router
//   @stackcraftmx/calcita/i18next       el adaptador de textos para i18next
//   @stackcraftmx/calcita/laravel       el reintento del 419 de Laravel (Sanctum)
//   @stackcraftmx/calcita/money         el dinero exacto en centavos enteros (sin librerías)
//   @stackcraftmx/calcita/filepond      la zona para soltar archivos con FilePond (filepond, react-filepond)
//   @stackcraftmx/calcita/react-hook-form  los mismos campos de /forms, conectados a react-hook-form
//   @stackcraftmx/calcita/next          la navegación de Next.js (App Router)
//   @stackcraftmx/calcita/date-pickers  fecha, fecha con hora, hora y mes con los selectores de MUI X (@mui/x-date-pickers, dayjs)

// ─── configuración: idioma, textos, zona, moneda y navegación ────────────────
export {ToolkitProvider} from '@/toolkit/ToolkitProvider.jsx';
export {useToolkitNavigation, useToolkitSettings} from '@/toolkit/toolkitContext.js';
export {useToolkitTranslation} from '@/toolkit/useToolkitTranslation.js';
export {default as ComponentTexts} from '@/toolkit/ComponentTexts.jsx';
export {
    DEFAULT_CURRENCY, DEFAULT_HOUR_CYCLE, DEFAULT_LANGUAGE, DEFAULT_LANGUAGES, HOUR_CYCLE, configureToolkit, toolkitSettings, translateToolkit,
} from '@/toolkit/toolkitSettings.js';
export {browserNavigation, createBrowserNavigation} from '@/toolkit/browserNavigation.js';
export {createHashNavigation} from '@/toolkit/hashNavigation.js';
export {documentBasePath, isPlainLeftClick} from '@/toolkit/navigationPaths.js';
export {createPathIndex, fillPath} from '@/toolkit/pathIndex.js';
export {combineTexts} from '@/toolkit/combineTexts.js';
export {default as toolkitTextsEs} from '@/locales/es.js';
export {default as toolkitTextsEn} from '@/locales/en.js';

// ─── avisos, confirmaciones y descargas ──────────────────────────────────────
export {
    ConfirmDialog, ModalWaiting, NEW_BUILD_NOTICE_VARIANT, NewBuildNotice, StaleBuildBoundary, TOAST_DEFAULT_OPTIONS, TOASTER_POSITION, Toaster, confirmActionMachine, dismissToast, errorsObjectToMessage,
    toastDefault, toastError, toastInfo, toastLoading, toastProblem, toastPromise, toastSuccess, toastWarn, useConfirmAction,
} from '@/feedback/index.js';
export {
    DEFAULT_FILE_TYPES, DOWNLOAD_STATUS, DownloadManager, UNKNOWN_FILE_TYPE, cancelDownload, clearFinishedDownloads, downloadsMachine, startDownload,
    useFileTypes,
} from '@/downloads/index.js';

// ─── el tema (opcional): el estilo de Stackcraft, con claro / oscuro y vidrio líquido ─
export {THEME_LOOK, TOP_BAR, createToolkitTheme} from '@/theme/createToolkitTheme.js';
export {isAndroidDevice} from '@/theme/androidDevice.js';
export {MINIMAL_BACKGROUND, MINIMAL_TONES} from '@/theme/components/minimalComponents.js';
export {STACKCRAFT, stackcraftDarkPalette, stackcraftLightPalette} from '@/theme/stackcraftPalette.js';
export {toolkitComponents} from '@/theme/toolkitComponents.js';
export {mergeComponents} from '@/theme/mergeComponents.js';
export {mergedSlotProps, piecePart, sxListOf, usePieceProps, withPieceSlots} from '@/theme/themePieces.js';
export {default as MarkedText} from '@/ui/labels/MarkedText.jsx';
export {parseMarkedText} from '@/ui/labels/markedTextPieces.js';
export {CSS_TOKENS, cssTokenDeclarationsOf, cssTokenOf} from '@/theme/cssTokens.js';
export {
    GLASS_INSET_PIXELS, GLASS_MENU_RADIUS_PIXELS, GLASS_OPACITY, GLASS_PANEL_RADIUS_PIXELS, ambientBackgroundOf, glassDropOf, glassStylesOf, glassSurfaceOf,
    FIELD_TONES, accentTextStylesOf, canvasFieldStylesOf, fieldPaletteOf, fieldWellStylesOf, fixedBackgroundLayerOf, isGlassTheme, materialBackgroundOf, materialStylesOf, materialSurfaceOf,
    scrollEdgeStylesOf, DEFAULT_GLASS_SURFACES, GLASS_OUTLINED_BUTTON, GLASS_SELECTED_TAB, GLASS_SURFACE, hasGlassSurface, surfaceStylesOf,
} from '@/theme/glassSurface.js';

// ─── el marco de la app, el menú compuesto y los permisos (RBAC / ABAC del proyecto) ─
export {AppLayout, MENU_POSITION} from '@/appShell/AppLayout.jsx';
export {MENU_LABEL_OVERFLOW} from '@/appShell/SideMenuEntry.jsx';
export {AuthLayout} from '@/appShell/AuthLayout.jsx';
export {default as BarActions} from '@/appShell/BarActions.jsx';
export {default as BarActionButton} from '@/appShell/BarActionButton.jsx';
export {default as BarSearch} from '@/appShell/BarSearch.jsx';
export {ACTIONS_MENU_ROW, default as ActionsMenu} from '@/ui/actions/ActionsMenu.jsx';
export {SELECTION_PHONE_LAYOUT, default as SelectionActions, selectionFloatsOnPhone} from '@/ui/actions/SelectionActions.jsx';
export {
    BAR_ACTION_LABEL, BAR_ACTIONS_PLACEMENT, BAR_ACTIONS_PLACEMENT_MODE, useBarActionsPlacement, useCloseBarActionsMenu,
} from '@/appShell/barActionsSlot.js';
export {BAR_CAPSULE_HEIGHT_PIXELS, default as BarCapsule} from '@/appShell/BarCapsule.jsx';
export {usesMobileTabBar} from '@/appShell/tabBarRule.js';
export {SettingSection, default as AppearanceSettings} from '@/appShell/AppearanceSettings.jsx';
export {barMenuPlacementOf} from '@/appShell/barMenuPlacement.js';
export {
    DESKTOP_MEDIA_QUERY, DRAWER_WIDTH_COLLAPSED, DRAWER_WIDTH_EXPANDED, MAIN_CONTENT_ID, MOBILE_TAB_BAR_HEIGHT, MOBILE_TAB_BAR_HEIGHT_PIXELS,
    MOBILE_TAB_LABEL_LINES, PHONE_LANDSCAPE_MEDIA_QUERY, PHONE_MEDIA_QUERY, aboveMobileTabBarOf,
} from '@/appShell/shellSizes.js';
export {useActiveMenuPath, useAppMenu} from '@/appShell/appMenuContext.js';
export {usePageTitle} from '@/appShell/pageTitle.jsx';
export {initialsOf, menuItemDescriptionOf, menuItemLabelOf, menuItemSectionOf, menuSectionsOf} from '@/appShell/menuItemText.js';
export {
    activeMenuItemOf, composeMenu, menuBadgeOf, menuBreadcrumbsOf, menuItemsWithIconsOf, mobileTabsOf, parentMenuItemOf, screenMenuItemsOf,
} from '@/navigation/appMenu.js';
export {menuBadgesFrom, useMenuBadges} from '@/navigation/useMenuBadges.js';
export {allowOnlyUnrestricted, createAccessChecker} from '@/access/accessRules.js';
export {default as Can} from '@/access/Can.jsx';
export {default as RequireAccess} from '@/access/RequireAccess.jsx';
export {useAccessChecker, useCan} from '@/access/useCan.js';
export {default as PermissionMatrix} from '@/access/PermissionMatrix.jsx';
export {composePermissionGroups, groupStateOf, withPermission, withPermissionGroup} from '@/access/permissionGroups.js';

// ─── entrar: las reglas de una contraseña nueva y su lista palomeada (los formularios van en /forms) ─
export {DEFAULT_PASSWORD_POLICY, PASSWORD_RULE, isPasswordAccepted, passwordChecksOf} from '@/auth/passwordRules.js';
export {default as PasswordChecklist} from '@/auth/PasswordChecklist.jsx';
export {ERROR_PAGE_KIND, default as ErrorPage} from '@/ui/layout/ErrorPage.jsx';

// ─── subir archivos (los de MUI; la zona de FilePond va en su propia puerta) ──
export {default as AttachmentsInput} from '@/upload/AttachmentsInput.jsx';
export {default as FileDropzone} from '@/upload/FileDropzone.jsx';
export {default as FileInput} from '@/upload/FileInput.jsx';
export {FILE_UPLOAD_STATUS, default as FileUploadInput} from '@/upload/FileUploadInput.jsx';
export {IMAGE_SHAPE, default as ImageInput} from '@/upload/ImageInput.jsx';
export {default as TemplateDownloadButton} from '@/upload/TemplateDownloadButton.jsx';
export {fileAppearanceOf} from '@/upload/fileAppearance.js';
export {FILE_ACCEPT_PRESETS, FILE_REJECTION, matchesAccept, parseFileSize, resolveAccept, screenFiles} from '@/upload/fileRules.js';
export {transferProgressOf} from '@/upload/transferProgress.js';
export {useFilePicker} from '@/upload/useFilePicker.js';
export {buildUploadActors, uploadMachine} from '@/upload/uploadMachine.js';
export {uploadWithProgress} from '@/upload/uploadWithProgress.js';
export {createChunkedUpload} from '@/upload/chunkedUpload.js';

// ─── pantalla: esqueleto, navegación, filtros, etiquetas, acciones y métricas ─
export {
    APP_BAR_HEIGHT_CSS_VARIABLE, BACK_BUTTON_MODE, BackButton, COMPARISON_OPERATOR, FILTER_DRAWER_ANCHOR, FILTER_DRAWER_CLOSE_PLACEMENT, FILTER_FIELD_KIND, FilterDrawer,
    activeDrawerFilterCountOf, comparisonOf, comparisonTextOf, filterDrawerChipsOf, filterDrawerDefaultsOf, filterDrawerKindsOf, filterKeysOf, CHART_VIEW, CalendarHeatmap, CollapsibleSection, ColorSchemeToggle, ContentDialog, CopyButton, DateRangeFilter,
    DefinitionList, DetailHeader, DictionaryText, DocumentTitle, DownloadMenu, FONT_SIZE_LEVELS, FontSizeToggle, FullPageLoader, GlassLensFilter, GlassPanel, HELP_CLOSE_REASON,
    HelpButton, HelpCarouselDialog, ICON_BADGE_CLASSES, ICON_BADGE_VARIANT, IconBadge, LANGUAGES,
    LanguageToggle, MetricCard, PageBreadcrumbs, PageHeader, PageHeading, ProfileHeader, ROUTE_TABS_MODE, RECORD_CARD_FOOTER_ALIGN, RecordCard, RecordCardSkeleton, RouteTabs,
    DashboardSkeleton, DefinitionListSkeleton, DetailHeaderSkeleton, SkeletonOverlay, TableSkeleton,
    TREND_DIRECTION,
    PeriodRangeSelector, QuickFilters, SCROLL_MARGIN_BELOW_APP_BAR, SECTION_TITLE_PLACEMENT, SEGMENTED_CONTROL_SX, ScrollableRow, SecretField, SectionCard, SegmentedControl,
    StatusChip, TableToggle, Tag, scrollableRow, tableRowTextOf, useActiveRouteTab, useAppBarHeightPublisher, useHelpCarousel,
} from '@/ui/index.js';

// ─── campos sueltos: la vista de cada campo, sin librería de formularios ────
// (conectados a formik en /forms y a react-hook-form en /react-hook-form; la fecha en /date-pickers)
export {default as CatalogInput} from '@/inputs/CatalogInput.jsx';
export {default as ColorInput} from '@/inputs/ColorInput.jsx';
export {default as FieldFrame} from '@/inputs/FieldFrame.jsx';
export {default as MaskedInput} from '@/inputs/MaskedInput.jsx';
export {INPUT_MASK, isMaskComplete, maskPatternOf, maskedTextOf, rawValueOf} from '@/inputs/inputMasks.js';
export {
    FORM_LABEL_PLACEMENT, FORM_LABEL_WIDTH, FORM_ROW_CLASS, FORM_SECTION_VARIANT, FormRow, TABLE_CELL_FIELD_LAYOUT, default as FormSection,
} from '@/inputs/FormSection.jsx';
export {default as CheckboxGroupInput} from '@/inputs/CheckboxGroupInput.jsx';
export {default as NumberInput} from '@/inputs/NumberInput.jsx';
export {default as TransferListInput} from '@/inputs/TransferListInput.jsx';
export {selectAllStateOf} from '@/inputs/selectAllState.js';
export {REPEATING_LAYOUT, REPEATING_PHONE_LAYOUT, default as RepeatingFields} from '@/inputs/RepeatingFields.jsx';
export {useRowKeys} from '@/inputs/useRowKeys.js';
export {UNSAVED_ROWS, createRowDraftsStore} from '@/inputs/rowDrafts.js';
export {default as UnsavedRowsBar} from '@/inputs/UnsavedRowsBar.jsx';
export {default as SelectInput} from '@/inputs/SelectInput.jsx';
export {default as WizardLayout} from '@/inputs/WizardLayout.jsx';
export {WIZARD_ACTIONS_PLACEMENT, WIZARD_ORIENTATION, WIZARD_STEP_SELECTION, isStepCompleted, openingStepOf, stepSelectionActionOf} from '@/inputs/wizardSteps.js';
export {default as TextInput} from '@/inputs/TextInput.jsx';
export {HEX_COLOR, MIN_CONTRAST, contrastOnWhite, readableVariantOf} from '@/inputs/colorContrast.js';
export {cleanNumberText, completeDecimals, groupThousands} from '@/inputs/numberText.js';
// los topes de los campos: LIMIT_MODE para elegir avisar o corregir; las funciones, para un campo propio del proyecto
export {
    LIMIT_KIND, LIMIT_MODE, compareNumberTexts, filesLimitProblemOf, fixedNumberText, isListFull, limitFixOf, limitModeOf, listLimitProblemOf,
    numberLimitProblemOf, textLimitProblemOf, wouldOverfillList,
} from '@/inputs/fieldLimits.js';
export {useLimitWarning} from '@/inputs/useLimitWarning.js';
export {fieldKeyOf, normalizedValidationMessage, ruleMessageOf, translateValidationMessage} from '@/forms/validationMessages.js';
export {useValidationText} from '@/forms/useValidationText.js';

// ─── tiempo y documentos: la cuenta regresiva y un PDF en una ventana ─────────
export {default as Countdown} from '@/ui/countdown/Countdown.jsx';
export {countdownClockOf, countdownPartsOf} from '@/ui/countdown/countdownParts.js';
export {useCountdown} from '@/ui/countdown/useCountdown.js';
export {default as PdfViewerDialog} from '@/ui/documents/PdfViewerDialog.jsx';

// ─── avisos legales: el de cookies y aceptar los términos ────────────────────
export {default as CookieNotice} from '@/legal/CookieNotice.jsx';
export {default as TermsAcceptanceDialog} from '@/legal/TermsAcceptanceDialog.jsx';
export {DEFAULT_COOKIE_CONSENT_KEY, useCookieConsent} from '@/legal/useCookieConsent.js';

// ─── diccionarios de valores del API ─────────────────────────────────────────
export {dictionaryEntryOf, labelOf, lookup, shortLabelOf} from '@/dictionaries/dictionaries.js';

// ─── formatos, fechas, errores del servidor y utilidades ─────────────────────
export {
    dayOfPlainDate, formatCurrency, formatDate, formatDateTime, formatFileSize, formatList, formatMonthName, formatMonthShortName, formatNumber,
    formatPercent, formatTime, formatWeekdayShortName, formattersOf,
} from '@/formatting.js';
export {useFormatters} from '@/toolkit/useFormatters.js';
export {parseInstant, parsePlainDate} from '@/dates.js';
export {fieldErrorsOf, problemMessage, problemTitle} from '@/problems.js';
export {newIdentifier} from '@/identifiers.js';
export {XLSX_CONTENT_TYPE, fileNameFromContentDisposition, isCompleteZip, saveBlob} from '@/files.js';
export {REDIRECT_PARAM, readRedirectParam, safeInternalPath, withRedirect} from '@/navigation.js';
export {recallListUrl, rememberListUrl, useRememberListUrl} from '@/lastListUrl.js';
export {currentHistoryIndex, forgetPageName, pageNameAt, rememberPageName, useNavigationTrail, usePageName} from '@/navigationTrail.js';
export {periodRangeIsValid, rangeEndAfterStartChange, rangeEndOptionsOf} from '@/periodRanges.js';
export {addLogSink, createLogger, setLogLevel} from '@/observability/logger.js';
export {isNewBuildPublished, reportPublishedBuild, useNewBuildPublished} from '@/observability/publishedBuild.js';
export {BUILD_WATCH_ACTION, buildWatchActionOf, publishedBuildIdOf} from '@/observability/buildWatch.js';
export {usePublishedBuildWatch} from '@/observability/usePublishedBuildWatch.js';

// ─── la petición de la casa: el cliente del servidor, sus errores y la recarga por una versión publicada ──
export {API_ERROR_STATUS, ApiError} from '@/api/ApiError.js';
export {API_RESPONSE_PARSE, apiErrorOf, apiUrlOf, createApiClient} from '@/api/createApiClient.js';
export {isStaleChunkError, recoverFromStaleChunk} from '@/api/staleChunks.js';

// ─── seguridad de la cuenta: códigos de recuperación, sesiones abiertas y bitácora (los formularios van en /forms) ──
export {ACCOUNT_EVENT_KIND, default as ActivityLog} from '@/security/ActivityLog.jsx';
export {default as RecoveryCodesDialog} from '@/security/RecoveryCodesDialog.jsx';
export {default as SessionsCard} from '@/security/SessionsCard.jsx';

// ─── bandeja tipo correo: las carpetas, la lista y la lectura ──
export {default as InboxLayout} from '@/inbox/InboxLayout.jsx';
export {default as MessageList} from '@/inbox/MessageList.jsx';
export {default as MessageView} from '@/inbox/MessageView.jsx';
export {inboxDateOf} from '@/inbox/inboxDates.js';

// ─── instalar la app (PWA): la invitación, los pasos por equipo y la entrada del menú de la cuenta ──
export {INSTALL_VARIANT, detectPlatform, parseIOSMajor, resolveInstallVariant} from '@/pwa/installInstructions.js';
export {useInstallPrompt} from '@/pwa/useInstallPrompt.js';
export {default as InstallInstructionsDialog, variantHasInstructions} from '@/pwa/InstallInstructionsDialog.jsx';
export {default as InstallPromptBanner} from '@/pwa/InstallPromptBanner.jsx';
export {default as InstallAppSetting} from '@/pwa/InstallAppSetting.jsx';
