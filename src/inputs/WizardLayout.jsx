// Lo que se ve de un formulario por pasos: los pasos, los campos del paso abierto y los botones (Anterior · Omitir este paso ·
// Siguiente o Enviar). No sabe de formik ni de react-hook-form: el FormWizard de cada uno (/forms y /react-hook-form) pone la
// lógica (qué revisa «Siguiente», qué hace «Omitir», si se puede saltar a otro paso) y le pasa su botón de enviar y su aviso de
// errores. Suelto sirve para armar un asistente propio con otra librería.
//
// Dos acomodos (WIZARD_ORIENTATION):
//   horizontal  los pasos en fila arriba y los campos abajo; en el teléfono no caben los nombres: «Paso 2 de 4» y su nombre;
//   vertical    uno debajo del otro, como un acordeón: los campos y los botones van dentro del paso abierto (también en el
//               teléfono). Es el de editar un expediente: se ve de un vistazo qué pasos hay y se entra al que hace falta.
//
// Los botones van abajo de los campos; con actionsPlacement (WIZARD_ACTIONS_PLACEMENT) van arriba, o arriba y abajo para los
// pasos largos. Con las dos botoneras, cada una es un grupo con su nombre (wizard.actionsTop / wizard.actionsBottom) y cada
// una lleva su propio motivo para no avanzar: con un solo id, los dos «Siguiente» apuntarían al mismo párrafo (HTML con un id
// repetido, y el lector de pantalla lee el primero que encuentra aunque el botón sea el otro). El aviso de errores del
// servidor sale una sola vez, junto a los botones de abajo (con solo `top`, junto a los de arriba).
//
// Con onStepSelect los títulos de los pasos se pulsan (con teclado también: son botones) y avisan qué paso se pidió; quien lo
// usa decide si salta. Sin él, los títulos solo informan (lo de siempre). Omitir es opcional: sin onSkip no sale el botón.
//
// Un paso que todavía no se puede dejar (faltan documentos obligatorios) lo dice con nextDisabledReason, ya traducido: «Siguiente»
// se ve apagado y no avanza, y el motivo sale en un aviso al pasar el cursor o al llegar con Tab. OJO: el botón NO lleva
// `disabled`: un botón apagado así no recibe el foco y con el teclado no habría cómo saber por qué; va con aria-disabled y la
// clase de apagado de MUI (se ve igual que uno apagado, también con el tema). En el teléfono un aviso no sale con el dedo: el
// motivo va escrito arriba de los botones. En el último paso el botón de enviar es de quien lo pasa en submitButton: él lo
// apaga (el FormWizard de formik y el de react-hook-form ya lo hacen); el motivo sale igual.
//
// Los textos se cambian con `texts`, con la forma de `common` en los textos del paquete: {wizard: {next: 'Continuar'}}.
//
// Para el lector de pantalla, los pasos son una lista en orden (no pestañas) y el abierto lleva aria-current="step"
// («paso actual»). OJO, MUI 9: su Stepper se vuelve una lista de pestañas (role tablist) en cuanto ve un StepButton
// directo, y en vertical el paso abierto lleva sus campos ADENTRO de esa lista: axe lo marca (una lista de pestañas solo
// admite pestañas) y el lector anunciaba «pestaña 2 de 4» sin panel que abrir. Con la parte stepButton de Calcita MUI no
// lo detecta, y cada título queda como un botón normal que se alcanza con Tab (como en MUI 7).
//
// Se cambia desde el tema del proyecto, como las piezas de MUI: components.CalcitaWizardLayout con defaultProps y
// styleOverrides de sus partes: stepper, stepButton, phoneSteps, actions, nextReason (el motivo escrito en el teléfono).
// Con las dos botoneras, las dos son la parte actions.
//
// Genérico del paquete: function (regla de la casa).
import {useId} from 'react';
import {useToolkitTranslation} from '@/toolkit/useToolkitTranslation.js';
import Box from '@mui/material/Box';
import Button, {buttonClasses} from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import StepContent from '@mui/material/StepContent';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import {WIZARD_ACTIONS_PLACEMENT, WIZARD_ORIENTATION, isStepCompleted} from '@/inputs/wizardSteps.js';
import {piecePart, usePieceProps, withPieceSlots} from '@/theme/themePieces.js';
import {warnUnknownProps} from '@/toolkit/unknownProps.js';

// sin pasos omitidos (quien no usa «Omitir» no tiene que mandar nada)
const NO_SKIPPED_KEYS = new Set();

// el nombre de la pieza en el tema y sus partes (theme.components.CalcitaWizardLayout)
const THEME_NAME = 'CalcitaWizardLayout';
const WizardStepper = piecePart(THEME_NAME, 'Stepper', Stepper);
const WizardStepButton = piecePart(THEME_NAME, 'StepButton', StepButton);
const WizardPhoneSteps = piecePart(THEME_NAME, 'PhoneSteps', Box);
const WizardActions = piecePart(THEME_NAME, 'Actions', Stack);
const WizardNextReason = piecePart(THEME_NAME, 'NextReason', Typography);

/**
 * @param {object} props
 * @param {Object[]} props.steps en orden
 * @param {string} props.steps[].key
 * @param {string} props.steps[].label ya traducido
 * @param {boolean} [props.steps[].optional] se puede omitir
 * @param {boolean} [props.steps[].completed] lleva la palomita; por omisión, en fila y sin pulsar, los de antes del abierto
 * @param {import('react').ReactNode} props.steps[].content los campos del paso
 * @param {number} props.activeIndex el paso que se ve
 * @param {Set<string>} [props.skippedKeys] los pasos omitidos
 * @param {boolean} [props.isSubmitting] mientras se envía, «Anterior» se apaga
 * @param {import('react').ReactNode} [props.nextDisabledReason] ya traducido: el paso abierto todavía no se puede dejar
 *     («Faltan 2 documentos»). «Siguiente» se ve apagado y no avanza, y el motivo sale en un aviso (escrito, en el teléfono).
 *     En el último paso, apague usted su submitButton. Sin él, como siempre
 * @param {'horizontal'|'vertical'} [props.orientation] uno de WIZARD_ORIENTATION; por omisión horizontal
 * @param {'bottom'|'top'|'both'} [props.actionsPlacement] uno de WIZARD_ACTIONS_PLACEMENT: dónde van los botones del paso;
 *     por omisión abajo, como antes. Con `both`, arriba y abajo (pasos largos)
 * @param {boolean} [props.hideBackOnFirstStep] en el primer paso no se pinta «Anterior» (no hay a dónde volver); por omisión
 *     sale apagado, como antes
 * @param {() => void} props.onBack
 * @param {() => void} props.onNext
 * @param {() => void} [props.onSkip] sin él no sale «Omitir este paso»
 * @param {(index: number) => void} [props.onStepSelect] con él, los títulos de los pasos se pulsan y avisan cuál se pidió
 * @param {import('react').ReactNode} props.submitButton el botón de enviar del último paso
 * @param {import('react').ReactNode} [props.problemAlert] el aviso de errores del servidor, arriba de los botones del último paso
 *     (con las dos botoneras, una sola vez: arriba de los de abajo)
 * @param {object} [props.texts] los textos que cambian, con la forma de `common`:
 *     {wizard: {next, back, skip, optional, skipped, stepOf, actionsTop, actionsBottom}}
 * @param {import('@mui/material').SxProps<import('@mui/material').Theme>} [props.sx] los estilos de esta pantalla en la columna de los pasos
 */
function WizardLayoutContent(props) {
    // lo que el proyecto puso en su tema (components.CalcitaWizardLayout.defaultProps) y encima lo que llega aquí
    const {
        steps, activeIndex, skippedKeys = NO_SKIPPED_KEYS, isSubmitting = false, nextDisabledReason = null,
        orientation = WIZARD_ORIENTATION.horizontal, actionsPlacement = WIZARD_ACTIONS_PLACEMENT.bottom, hideBackOnFirstStep = false,
        onBack, onNext, onSkip, onStepSelect, submitButton, problemAlert, texts, sx, ...unknownProps
    } = usePieceProps(props, THEME_NAME);
    warnUnknownProps(THEME_NAME, unknownProps);
    const {t} = useToolkitTranslation('common', texts);
    // un id del motivo por botonera: cada «Siguiente» apunta al suyo (ver el encabezado)
    const topReasonId = useId();
    const bottomReasonId = useId();
    const activeStep = steps[activeIndex];
    const isLastStep = activeIndex === steps.length - 1;
    const isVertical = orientation === WIZARD_ORIENTATION.vertical;
    const isSelectable = typeof onStepSelect === 'function';
    const isBackHidden = hideBackOnFirstStep && activeIndex === 0;
    const isNextBlocked = Boolean(nextDisabledReason);
    // dónde van los botones: un valor que no es del diccionario se queda abajo, como antes
    const hasTopActions = actionsPlacement === WIZARD_ACTIONS_PLACEMENT.top || actionsPlacement === WIZARD_ACTIONS_PLACEMENT.both;
    const hasBottomActions = actionsPlacement !== WIZARD_ACTIONS_PLACEMENT.top;
    const hasTwoActionBars = hasTopActions && hasBottomActions;

    // el título de un paso: con onStepSelect es un botón (se pulsa y se llega con Tab); sin él, solo informa
    const stepTitleOf = (step, index) => {
        let caption;
        if (skippedKeys.has(step.key)) {
            caption = t('wizard.skipped');
        } else if (step.optional) {
            caption = t('wizard.optional');
        }
        const optional = caption && <Typography variant="caption" color="textSecondary">{caption}</Typography>;
        if (isSelectable) {
            // un botón normal y no una pestaña: sin el rol, la marca de elegida ni la posición que MUI 9 le pone, y con Tab
            // en todos (MUI 9 deja solo el abierto); el abierto se anuncia como «paso actual»
            return (
                <WizardStepButton optional={optional} onClick={() => onStepSelect(index)} role={undefined} tabIndex={0}
                                  aria-selected={undefined} aria-posinset={undefined} aria-setsize={undefined}
                                  aria-current={index === activeIndex ? 'step' : undefined}>
                    {step.label}
                </WizardStepButton>
            );
        }
        return <StepLabel optional={optional}>{step.label}</StepLabel>;
    };

    // el botón de seguir: «Siguiente», o el de enviar en el último paso. Con un motivo para no avanzar, «Siguiente» se ve
    // apagado pero se sigue alcanzando con Tab (aria-disabled, no disabled: ver el encabezado), no hace nada al pulsarlo y
    // apunta al motivo de SU botonera (reasonId)
    const forwardButtonOf = (reasonId) => {
        const nextButton = isLastStep ? submitButton : (
            <Button variant="contained" size="large" onClick={isNextBlocked ? undefined : onNext}
                    {...(isNextBlocked && {'aria-disabled': true, 'aria-describedby': reasonId, className: buttonClasses.disabled})}>
                {t('wizard.next')}
            </Button>
        );
        // el aviso va sobre una caja alrededor del botón: un botón que se ve apagado no recibe el cursor (MUI le quita los
        // eventos) y la caja sí. En el teléfono no se abre con el dedo: ahí el motivo va escrito
        if (!isNextBlocked) {
            return nextButton;
        }
        return (
            <Tooltip title={nextDisabledReason} describeChild disableTouchListener>
                <Box component="span" sx={{display: 'flex', flexDirection: 'column'}}>{nextButton}</Box>
            </Tooltip>
        );
    };

    // una botonera del paso abierto. Con las dos, cada una es un grupo con su nombre («Botones del paso, arriba»); con una
    // sola, sin grupo, como siempre
    const actionsOf = (reasonId, groupLabelKey) => {
        const groupProps = hasTwoActionBars ? {role: 'group', 'aria-label': t(groupLabelKey)} : {};
        const buttons = (
            // sin «Anterior», los de seguir se quedan a la derecha (solos, space-between los mandaba a la izquierda; un margen
            // automático no sirve: Stack les pone margin 0 a sus hijos con más fuerza)
            <WizardActions direction={{xs: 'column-reverse', sm: 'row'}} spacing={1.5} ownSx={{justifyContent: isBackHidden ? 'flex-end' : 'space-between'}}
                           {...(!isNextBlocked && groupProps)}>
                {!isBackHidden && (
                    <Button variant="text" color="inherit" disabled={activeIndex === 0 || isSubmitting} onClick={onBack}>
                        {t('wizard.back')}
                    </Button>
                )}
                <Stack direction={{xs: 'column-reverse', sm: 'row'}} spacing={1.5}>
                    {activeStep.optional && !isLastStep && onSkip && (
                        <Button variant="text" onClick={onSkip}>{t('wizard.skip')}</Button>
                    )}
                    {forwardButtonOf(reasonId)}
                </Stack>
            </WizardActions>
        );
        // sin motivo, los botones solos, como siempre. Con un motivo, escrito arriba de los botones en el teléfono (en
        // pantallas anchas lo dice el aviso), y el grupo abarca el motivo y los botones. useFlexGap: el motivo escondido no
        // deja hueco arriba de los botones
        if (!isNextBlocked) {
            return buttons;
        }
        return (
            <Stack spacing={1} useFlexGap {...groupProps}>
                <WizardNextReason id={reasonId} variant="body2" color="textSecondary" ownSx={{display: {xs: 'block', sm: 'none'}}}>
                    {nextDisabledReason}
                </WizardNextReason>
                {buttons}
            </Stack>
        );
    };
    const topActions = hasTopActions ? actionsOf(topReasonId, 'wizard.actionsTop') : null;
    const bottomActions = hasBottomActions ? actionsOf(bottomReasonId, 'wizard.actionsBottom') : null;
    // el aviso de errores del servidor, una sola vez y en el último paso: junto a los botones de abajo; con solo los de
    // arriba, junto a esos (arriba de los botones, como siempre)
    const problemAlertAboveTop = isLastStep && !hasBottomActions ? problemAlert : null;
    const problemAlertAboveBottom = isLastStep && hasBottomActions ? problemAlert : null;
    const completedOf = (step, index) => isStepCompleted(step, {index, activeIndex, skippedKeys, isSelectable});

    if (isVertical) {
        return (
            // nonLinear: con los títulos que se pulsan, MUI no debe apagar los pasos de adelante
            <WizardStepper activeStep={activeIndex} orientation="vertical" nonLinear={isSelectable}>
                {steps.map((step, index) => (
                    <Step key={step.key} completed={completedOf(step, index)} aria-current={!isSelectable && index === activeIndex ? 'step' : undefined}>
                        {stepTitleOf(step, index)}
                        {/* solo el paso abierto tiene sus campos montados: al cerrarse se desmontan (unmountOnExit). Los botones
                            van solo en el abierto: el que se cierra (la animación dura un momento) ya no es el paso de esos
                            botones, y un «Guardar» repetido confunde */}
                        <StepContent slotProps={{transition: {unmountOnExit: true}}}>
                            {/* los de arriba, bajo el título del paso y antes de los campos (con actionsPlacement top o both) */}
                            <Stack spacing={3} sx={{pt: 1}}>
                                {index === activeIndex && problemAlertAboveTop}
                                {index === activeIndex && topActions}
                                <Box>{step.content}</Box>
                                {index === activeIndex && problemAlertAboveBottom}
                                {index === activeIndex && bottomActions}
                            </Stack>
                        </StepContent>
                    </Step>
                ))}
            </WizardStepper>
        );
    }

    return (
        <Stack sx={sx} spacing={3}>
            {/* en el teléfono los nombres de los pasos no caben: se dice en qué paso va */}
            <WizardStepper activeStep={activeIndex} alternativeLabel nonLinear={isSelectable} ownSx={{display: {xs: 'none', sm: 'flex'}}}>
                {steps.map((step, index) => (
                    <Step key={step.key} completed={completedOf(step, index)} aria-current={!isSelectable && index === activeIndex ? 'step' : undefined}>
                        {stepTitleOf(step, index)}
                    </Step>
                ))}
            </WizardStepper>
            <WizardPhoneSteps ownSx={{display: {xs: 'block', sm: 'none'}}}>
                <Typography variant="overline" color="textSecondary">{t('wizard.stepOf', {current: activeIndex + 1, total: steps.length})}</Typography>
                <Typography variant="h6">{activeStep.label}</Typography>
            </WizardPhoneSteps>

            {/* los de arriba, entre los pasos y los campos (con actionsPlacement top o both) */}
            {problemAlertAboveTop}
            {topActions}

            <Box>{activeStep.content}</Box>

            {problemAlertAboveBottom}
            {bottomActions}
        </Stack>
    );
}

// lo que se exporta: la pieza con slots y slotProps para cambiar sus partes (themePieces.js)
const WizardLayout = withPieceSlots(WizardLayoutContent, THEME_NAME);
export default WizardLayout;
