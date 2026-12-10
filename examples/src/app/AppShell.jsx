// El marco de las pantallas con sesión: AppLayout del framework (la barra con el logo, el menú lateral por secciones,
// como las plantillas de MUI) con el menú compuesto con el menu.js de cada módulo y la persona de la sesión.
//
// Sin sesión no se entra: lleva a iniciar sesión, y de regreso a la pantalla que se quería abrir (?next=). Con sesión, si hay
// términos de uso nuevos que la persona no ha aceptado, se le piden antes de seguir (TermsAcceptanceDialog; no acepta = sale).
//
// Lo que se agrega sin tocar el framework: el estilo, dónde van las acciones de cada pantalla en escritorio (en la barra o
// dentro de la pantalla: barActionsPlacement) y «Instalar la app» en el menú de la cuenta (accountSettings), «Entrar con otro
// perfil» en el menú de la cuenta (accountMenuItems) y la tarjeta de abajo del menú (sidebarFooter). Un nombre del menú que no
// cabe baja de renglón en lugar de cortarse (menuLabelOverflow): en el menú se tiene que leer a dónde lleva cada entrada.
// En el teléfono y la tableta, la barra de pestañas lleva hasta MAX_MOBILE_TABS (maxMobileTabs); lo demás, en «Más».
//
// El menú no se escribe aquí: composeMenu descubre los menu.js de los módulos y deja solo los que la sesión puede ver;
// al cambiar los permisos de su perfil, el menú cambia solo.
//
// Lo renderiza la app: arrow (regla de la casa).
import {useMemo, useState} from 'react';
import {Navigate, Outlet, useLocation, useNavigate} from 'react-router';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import SwitchAccountOutlinedIcon from '@mui/icons-material/SwitchAccountOutlined';
import {
    AppLayout, InstallAppSetting, MENU_LABEL_OVERFLOW, TermsAcceptanceDialog, composeMenu, toastSuccess, useAccessChecker, useMenuBadges,
    useToolkitTranslation,
} from '@stackcraftmx/calcita';
import {useAccount} from '@stackcraftmx/calcita/account';
import {useIsNavigating} from '@stackcraftmx/calcita/react-router';

import {BarActionsPlacementSetting, useBarActionsPlacementChoice} from '@/app/BarActionsPlacementSetting.jsx';
import {GlassModeSetting} from '@/app/GlassModeSetting.jsx';
import {fetchMenuBadges} from '@/app/menuBadgesApi.js';
import {acceptTerms} from '@/app/termsApi.js';
import {APP_PATHS, publicUrlOf} from '@/core';

// cada módulo declara su entrada en su menu.js (orden, permiso, sección, texto e ícono)
const MENU_MODULES = import.meta.glob('@/modules/*/menu.js', {eager: true});
// lo más que van en la barra de pestañas, contando «Más»: en un iPad cabían 9 y se leían apretadas
const MAX_MOBILE_TABS = 6;

/** El logo de los ejemplos: el de Stackcraft, redondo. */
const Logo = () => <Box component="img" src={publicUrlOf('branding/stackcraft-logo.svg')} alt="" sx={{width: 28, height: 28, borderRadius: '50%'}} />;

/** La tarjeta de abajo del menú lateral. */
const SidebarCard = () => {
    const {t} = useToolkitTranslation('shell');
    return (
        <Paper variant="outlined" sx={{p: 1.5, whiteSpace: 'normal', bgcolor: 'background.default'}}>
            <Typography variant="subtitle2">{t('footer.title')}</Typography>
            <Typography variant="caption" color="textSecondary" component="p">{t('footer.text')}</Typography>
        </Paper>
    );
};

// el texto de los términos de ejemplo, párrafo por párrafo (shellTexts.js)
const TERMS_PARAGRAPHS = Object.freeze(['intro', 'use', 'data', 'security', 'changes', 'closing']);

const TermsText = () => {
    const {t} = useToolkitTranslation('shell');
    return (
        <Stack spacing={2}>
            {TERMS_PARAGRAPHS.map((paragraph) => <Typography key={paragraph} variant="body2">{t(`legal.terms.${paragraph}`)}</Typography>)}
        </Stack>
    );
};

export const AppShell = () => {
    const {t} = useToolkitTranslation('shell');
    const {session, signOut, refreshSession} = useAccount();
    const {pathname, search} = useLocation();
    const navigate = useNavigate();
    const canAccess = useAccessChecker();
    const isNavigating = useIsNavigating();
    const [isSigningOut, setIsSigningOut] = useState(false);
    const menuItems = useMemo(() => composeMenu(MENU_MODULES, {canAccess}), [canAccess]);
    // dónde van las acciones de cada pantalla en escritorio (el ajuste del menú de la cuenta)
    const [barActionsPlacement, chooseBarActionsPlacement] = useBarActionsPlacementChoice();

    // salir a propósito: a iniciar sesión sin «regresar a», y luego se cierra la sesión
    const leave = async () => {
        setIsSigningOut(true);
        navigate(APP_PATHS.signIn);
        await signOut();
    };
    const accountMenuItems = [{onClick: leave, labelKey: 'shell:account.switchProfile', Icon: SwitchAccountOutlinedIcon}];

    // los numeritos del menú (lo pendiente de cada pantalla), pedidos al servidor
    const {menuBadges} = useMenuBadges(fetchMenuBadges);

    // guard clause: sin sesión, a iniciar sesión con la pantalla que se quería abrir
    if (!session) {
        return <Navigate to={`${APP_PATHS.signIn}?next=${encodeURIComponent(`${pathname}${search}`)}`} replace />;
    }

    // los términos de uso: si la versión vigente no es la que aceptó, se piden antes de seguir (no acepta = sale)
    const termsPending = Boolean(session.terms) && session.terms.accepted !== session.terms.current;

    return (
        <>
            <AppLayout logo={<Logo />} brandName={t('title')} brandCaption={t('caption')} menuItems={menuItems} user={session.user}
                       profilePath={APP_PATHS.profile} accountMenuItems={accountMenuItems} onSignOut={leave} isSigningOut={isSigningOut}
                       isNavigating={isNavigating} menuBadges={menuBadges} barActionsPlacement={barActionsPlacement}
                       accountSettings={(
                           <>
                               <GlassModeSetting />
                               <BarActionsPlacementSetting value={barActionsPlacement} onChange={chooseBarActionsPlacement} />
                               <InstallAppSetting />
                           </>
                       )}
                       sidebarFooter={<SidebarCard />} menuLabelOverflow={MENU_LABEL_OVERFLOW.wrap} maxMobileTabs={MAX_MOBILE_TABS}>
                <Outlet />
            </AppLayout>
            <TermsAcceptanceDialog open={termsPending} version={session.terms?.current} title={t('legal.termsTitle')} onDecline={leave}
                                   onAccept={async ({version}) => {
                                       await acceptTerms({version});
                                       await refreshSession();
                                       toastSuccess(t('legal.termsAccepted', {version}));
                                   }}>
                <TermsText />
            </TermsAcceptanceDialog>
        </>
    );
};
