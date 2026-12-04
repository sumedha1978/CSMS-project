import { useState } from 'react';
import {
    Box,
    Button,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    CircularProgress,
    Grid,
    Switch,
    FormControlLabel,
    Typography,
    Chip,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useEffect } from 'react';
import ConfirmDialog from './ConfirmDialog';

const editChargerSchema = z.object({
    vendor: z.string().min(1, 'Vendor is required'),
    model: z.string().min(1, 'Model is required'),
    capacityKw: z.preprocess(
        (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
        z.number().min(0, 'Capacity must be positive').nullable().optional()
    ),
    enabled: z.boolean(),
});

/**
 * Edit Charger Dialog — pre-filled with existing charger data.
 * Only vendor, model, capacityKw, and enabled are user-editable.
 * siteId and companyId are silently preserved from the existing record.
 */
export default function EditChargerDialog({
    open,
    onClose,
    onSubmit,
    isSubmitting,
    charger = null,
}) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [pendingData, setPendingData] = useState(null);

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors, isDirty },
    } = useForm({
        resolver: zodResolver(editChargerSchema),
        defaultValues: {
            vendor: '',
            model: '',
            capacityKw: '',
            enabled: true,
        },
    });

    // Reset form when dialog opens with new charger data
    useEffect(() => {
        if (open && charger) {
            reset({
                vendor: charger.vendor || '',
                model: charger.model || '',
                capacityKw: charger.capacityKw ?? '',
                enabled: !!charger.enabled,
            });
        }
    }, [open, charger, reset]);

    const textFieldStyle = {
        '& .MuiOutlinedInput-root': {
            borderRadius: 2,
        },
    };

    const readOnlyFieldStyle = {
        '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            backgroundColor: '#f1f5f9',
        },
        '& .MuiInputBase-input.Mui-disabled': {
            WebkitTextFillColor: '#475569',
        },
    };

    // Step 1: Show confirmation dialog
    const handleFormSubmit = (data) => {
        setPendingData(data);
        setConfirmOpen(true);
    };

    // Step 2: User confirmed — submit to parent
    const handleConfirm = () => {
        setConfirmOpen(false);
        if (pendingData && charger) {
            // Silently include siteId and companyId from existing record
            const payload = {
                ...pendingData,
                siteId: charger.siteId,
                companyId: charger.companyId,
            };
            onSubmit(charger.chargerId, payload);
        }
    };

    const handleConfirmCancel = () => {
        setConfirmOpen(false);
        setPendingData(null);
    };

    const handleClose = () => {
        setConfirmOpen(false);
        setPendingData(null);
        onClose();
    };

    if (!charger) return null;

    return (
        <>
            <Dialog
                open={open}
                onClose={handleClose}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        fontWeight: 700,
                        fontSize: '1.25rem',
                        borderBottom: '1px solid #e2e8f0',
                        pb: 2,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                    }}
                >
                    Edit Charger
                    <Chip
                        label={charger.chargerId}
                        size="small"
                        sx={{
                            backgroundColor: '#eff6ff',
                            color: '#1e40af',
                            fontWeight: 700,
                            fontFamily: '"JetBrains Mono", monospace',
                            fontSize: '0.78rem',
                        }}
                    />
                </DialogTitle>
                <Box component="form" onSubmit={handleSubmit(handleFormSubmit)}>
                    <DialogContent sx={{ pt: 3 }}>
                        <Grid container spacing={2.5} mt={0.5}>
                            {/* Read-only: Charger ID */}
                            <Grid item xs={12}>
                                <TextField
                                    label="Charger ID"
                                    value={charger.chargerId}
                                    fullWidth
                                    disabled
                                    sx={readOnlyFieldStyle}
                                    helperText="Charger ID cannot be changed"
                                />
                            </Grid>

                            {/* Editable: Vendor */}
                            <Grid item xs={12} sm={6}>
                                <Controller
                                    name="vendor"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            label="Vendor *"
                                            placeholder="e.g., Alfen BV"
                                            fullWidth
                                            error={!!errors.vendor}
                                            helperText={errors.vendor?.message}
                                            sx={textFieldStyle}
                                        />
                                    )}
                                />
                            </Grid>

                            {/* Editable: Model */}
                            <Grid item xs={12} sm={6}>
                                <Controller
                                    name="model"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            label="Model *"
                                            placeholder="e.g., Eve Single Pro-line"
                                            fullWidth
                                            error={!!errors.model}
                                            helperText={errors.model?.message}
                                            sx={textFieldStyle}
                                        />
                                    )}
                                />
                            </Grid>

                            {/* Editable: Capacity kW */}
                            <Grid item xs={12} sm={6}>
                                <Controller
                                    name="capacityKw"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            label="Capacity (kW)"
                                            placeholder="e.g., 60"
                                            type="number"
                                            inputProps={{ step: 'any' }}
                                            fullWidth
                                            error={!!errors.capacityKw}
                                            helperText={errors.capacityKw?.message}
                                            sx={textFieldStyle}
                                        />
                                    )}
                                />
                            </Grid>

                            {/* Editable: Enabled toggle */}
                            {/* <Grid item xs={12} sm={6}>
                                <Controller
                                    name="enabled"
                                    control={control}
                                    render={({ field }) => (
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={field.value}
                                                    onChange={field.onChange}
                                                    sx={{
                                                        '& .MuiSwitch-switchBase.Mui-checked': {
                                                            color: '#16a34a',
                                                            '&:hover': { backgroundColor: 'rgba(22, 163, 74, 0.08)' },
                                                        },
                                                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                                            backgroundColor: '#16a34a',
                                                        },
                                                    }}
                                                />
                                            }
                                            label={
                                                <Typography
                                                    sx={{
                                                        fontWeight: 600,
                                                        fontSize: '0.9rem',
                                                        color: field.value ? '#16a34a' : '#64748b',
                                                    }}
                                                >
                                                    {field.value ? 'Enabled' : 'Disabled'}
                                                </Typography>
                                            }
                                            sx={{ mt: 1 }}
                                        />
                                    )}
                                />
                            </Grid> */}
                        </Grid>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
                        <Button
                            onClick={handleClose}
                            sx={{
                                color: '#64748b',
                                fontWeight: 600,
                                textTransform: 'none',
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            type="submit"
                            disabled={isSubmitting || !isDirty}
                            startIcon={
                                isSubmitting ? (
                                    <CircularProgress size={20} color="inherit" />
                                ) : (
                                    <SaveIcon />
                                )
                            }
                            sx={{
                                backgroundColor: '#2563eb',
                                borderRadius: 2,
                                px: 3,
                                fontWeight: 600,
                                textTransform: 'none',
                                boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)',
                                '&:hover': {
                                    backgroundColor: '#1d4ed8',
                                },
                                '&:disabled': {
                                    backgroundColor: '#93c5fd',
                                },
                            }}
                        >
                            {isSubmitting ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>

            {/* Confirmation Dialog */}
            <ConfirmDialog
                open={confirmOpen}
                title="Confirm Changes"
                message={`Are you sure you want to save the changes to charger ${charger.chargerId}?`}
                onConfirm={handleConfirm}
                onCancel={handleConfirmCancel}
                confirmText="Save"
                cancelText="Cancel"
                confirmColor="#2563eb"
            />
        </>
    );
}
