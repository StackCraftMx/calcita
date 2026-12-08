import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import MailOutlineIcon from '@mui/icons-material/MailOutlined';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import {useToolkitTranslation} from '@stackcraftmx/calcita';

const BADGE_COLORS = ['primary', 'secondary', 'error', 'success'] as const;
const UNREAD_MESSAGES = 4;
// un número grande para ver el tope (99+)
const PENDING_NOTIFICATIONS = 120;
const BADGE_MAX = 99;

// el número va en el aria-label del botón y la insignia es solo dibujo (aria-hidden): con «99+» a la vista y «120 mensajes
// nuevos» de nombre, el nombre no contenía lo que se ve (WCAG 2.5.3, axe: label-content-name-mismatch)
const DRAWN_BADGE = {badge: {'aria-hidden': true}} as const;
const Badges = () => {
    const {t} = useToolkitTranslation('catalog');
    return (
        <Stack direction="row" spacing={2} useFlexGap sx={{flexWrap: 'wrap', alignItems: 'center'}}>
            {BADGE_COLORS.map((color) => (
                <IconButton key={color} aria-label={t('chips.badges.messages', {count: UNREAD_MESSAGES})}>
                    <Badge badgeContent={UNREAD_MESSAGES} color={color} slotProps={DRAWN_BADGE}><MailOutlineIcon /></Badge>
                </IconButton>
            ))}
            {/* con tope, el nombre dice lo que se ve: «Más de 99…» y no «120…» (la insignia «99+» se ve aunque esté escondida
                del lector, y quien maneja la computadora con la voz dice lo que ve) */}
            <IconButton aria-label={t('chips.badges.messagesOverMax', {max: BADGE_MAX})}>
                <Badge badgeContent={PENDING_NOTIFICATIONS} max={BADGE_MAX} color="error" slotProps={DRAWN_BADGE}><NotificationsNoneIcon /></Badge>
            </IconButton>
            <IconButton aria-label={t('chips.badges.news')}>
                <Badge variant="dot" color="error"><NotificationsNoneIcon /></Badge>
            </IconButton>
        </Stack>
    );
};

export default Badges;
