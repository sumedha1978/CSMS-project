import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';

/**
 * Reusable confirmation dialog with customizable title, message, and button labels.
 */
export default function ConfirmDialog({
    open,
    title = 'Confirm',
    message = 'Are you sure?',
    onConfirm,
    onCancel,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    confirmColor = '#2563eb',
}) {
    return (
        <Dialog
            open={open}
            onClose={onCancel}
            maxWidth="xs"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                },
            }}
        >
            <DialogTitle sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
                {title}
            </DialogTitle>
            <DialogContent>
                <DialogContentText sx={{ color: '#475569', fontSize: '0.9rem' }}>
                    {message}
                </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
                <Button
                    onClick={onCancel}
                    sx={{
                        color: '#64748b',
                        fontWeight: 600,
                        textTransform: 'none',
                    }}
                >
                    {cancelText}
                </Button>
                <Button
                    variant="contained"
                    onClick={onConfirm}
                    sx={{
                        backgroundColor: confirmColor,
                        borderRadius: 2,
                        px: 3,
                        fontWeight: 600,
                        textTransform: 'none',
                        '&:hover': {
                            backgroundColor: confirmColor,
                            filter: 'brightness(0.9)',
                        },
                    }}
                >
                    {confirmText}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
