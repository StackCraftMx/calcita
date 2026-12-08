import {useState} from 'react';
import Stack from '@mui/material/Stack';
import type {Theme} from '@mui/material/styles';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import {QuickFilters, StatusChip, Tag, accentTextStylesOf, dictionaryEntryOf, useToolkitTranslation} from '@stackcraftmx/calcita';

// El estado de un pedido como llega del API → su texto (dictionaries:orderStatus.<valor>), su explicación y su color.
// El color es información: verde lo que terminó bien, ámbar lo que espera, rojo lo que no siguió.
const ORDER_STATUS = {
    pending: dictionaryEntryOf('pending', 'orderStatus.pending', 'warning', {hasShortLabel: true}),
    paid: dictionaryEntryOf('paid', 'orderStatus.paid', 'default'),
    shipped: dictionaryEntryOf('shipped', 'orderStatus.shipped', 'info'),
    delivered: dictionaryEntryOf('delivered', 'orderStatus.delivered', 'success'),
    canceled: dictionaryEntryOf('canceled', 'orderStatus.canceled', 'error'),
};

// conteos de mentira para los filtros rápidos (en la app vienen del servidor)
const QUICK_FILTER_COUNTS = {pending: 13, paid: 14, delivered: 1207};

const FrameworkTags = () => {
    const {t} = useToolkitTranslation('catalog');
    const [quickFilter, setQuickFilter] = useState('');

    const totalCount = Object.values(QUICK_FILTER_COUNTS).reduce((sum, count) => sum + count, 0);
    const quickFilterOptions = [
        {value: '', label: t('chips.framework.all'), count: totalCount},
        ...Object.entries(QUICK_FILTER_COUNTS).map(([status, count]) => ({value: status, label: t(`chips.framework.status.${status}`), count})),
    ];

    return (
        <Stack spacing={2.5}>
            <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap', alignItems: 'center'}}>
                <Tag label={t('samples.retail')} tooltip={t('chips.framework.tagTooltip')} />
                <Tag label={t('samples.wholesale')} color="info" tooltip={t('chips.framework.tagTooltip')} />
                {/* el ícono toma el color de su letra, también con la letra teñida desde sx y en oscuro. La letra teñida con
                    accentTextStylesOf: el verde tal cual daba 4.36:1 sobre el gris del minimalista (la norma pide 4.5:1) */}
                <Tag label={t('chips.framework.freeShipping')} icon={<LocalShippingOutlinedIcon />} />
                <Tag label={t('chips.framework.tintedTag')} icon={<VerifiedUserOutlinedIcon />}
                     sx={(theme: Theme) => ({...accentTextStylesOf(theme, 'success'), borderColor: 'success.main'})} />
                {/* un ícono con su propio color se respeta */}
                <Tag label={t('chips.framework.verified')} icon={<VerifiedOutlinedIcon color="success" />} />
            </Stack>
            <Stack direction="row" spacing={2} useFlexGap sx={{flexWrap: 'wrap', alignItems: 'center'}}>
                {Object.keys(ORDER_STATUS).map((status) => <StatusChip key={status} dictionary={ORDER_STATUS} value={status} />)}
            </Stack>
            <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap', alignItems: 'center'}}>
                {Object.keys(ORDER_STATUS).map((status) => <StatusChip key={status} dictionary={ORDER_STATUS} value={status} variant="chip" />)}
            </Stack>
            <QuickFilters value={quickFilter} onChange={setQuickFilter} options={quickFilterOptions}
                          caption={t('chips.framework.quickCaption')} ariaLabel={t('chips.framework.quickCaption')} />
        </Stack>
    );
};

export default FrameworkTags;
