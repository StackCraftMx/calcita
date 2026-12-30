// Un cargador propio con useFilePicker: la misma revisión de tipo y peso, los mismos motivos y soltar encima, con el botón o la
// tarjeta que pida el diseño. Aquí, una tarjeta «Suelte la foto del ticket».
import {useState} from 'react';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import FormHelperText from '@mui/material/FormHelperText';
import Typography from '@mui/material/Typography';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import {useFilePicker} from '@stackcraftmx/calcita';

const OwnPickerDemo = () => {
    const [ticket, setTicket] = useState<File | null>(null);
    // 1. Las reglas y qué hacer con lo que pasa. Con rejectionInField, el motivo de lo que no pasa llega en rejectionText
    const picker = useFilePicker({accept: 'image', maxSize: '3 MB', onAccept: setTicket, rejectionInField: true});

    return (
        <Card variant="outlined" sx={{maxWidth: 360, outline: picker.isDragging ? 2 : 0, outlineStyle: 'dashed', outlineColor: 'primary.main'}}>
            {/* 2. El input escondido y el área que lo abre o recibe lo que se suelta */}
            <input {...picker.inputProps} aria-label="Foto del ticket" />
            <CardActionArea onClick={picker.open} {...picker.dropHandlers} sx={{p: 3, textAlign: 'center'}}>
                <ReceiptLongOutlinedIcon color="primary" fontSize="large" />
                <Typography variant="subtitle1">{ticket ? ticket.name : 'Suelte aquí la foto del ticket'}</Typography>
                <Typography variant="body2" color="textSecondary">o pique para elegirla · imagen de hasta 3 MB</Typography>
            </CardActionArea>
            {/* 3. El motivo, junto a la tarjeta */}
            {picker.rejectionText && <FormHelperText error role="alert" sx={{px: 3, pb: 2, mt: 0}}>{picker.rejectionText}</FormHelperText>}
        </Card>
    );
};

export default OwnPickerDemo;
