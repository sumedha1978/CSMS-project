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
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useEffect } from 'react';

const chargerSchema = z.object({
    chargerId: z.string()
        .min(3, 'Charger ID must be at least 3 characters')
        .max(50, 'Charger ID must be less than 50 characters')
        .regex(/^[A-Za-z0-9_-]+$/, 'Charger ID can only contain letters, numbers, hyphens, and underscores'),
    address: z.string().optional(),
    latitude: z.preprocess((val) => (val === '' || val === null || val === undefined ? null : Number(val)), z.number().nullable().optional()),
    longitude: z.preprocess((val) => (val === '' || val === null || val === undefined ? null : Number(val)), z.number().nullable().optional()),
    vendor: z.string().min(1, 'Vendor is required'),
    model: z.string().min(1, 'Model is required'),
    capacityKw: z.preprocess((val) => (val === '' || val === null || val === undefined ? null : Number(val)), z.number().min(0, 'Capacity must be positive').nullable().optional()),
    firmware_version: z.string().optional(),
});

/**
 * Add Charger Dialog component
 */
export default function AddChargerDialog({
    open,
    onClose,
    onSubmit,
    isSubmitting,
    initialData = {},
}) {
    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(chargerSchema),
        defaultValues: {
            chargerId: '',
            vendor: '',
            model: '',
            address: '',
            latitude: '',
            longitude: '',
            capacityKw: '',
            firmware_version: '',
            ...initialData,
        },
    });

    // Reset form only when dialog opens
    useEffect(() => {
        if (open) {
            reset({
                chargerId: '',
                vendor: '',
                model: '',
                address: '',
                latitude: '',
                longitude: '',
                capacityKw: '',
                firmware_version: '',
                ...initialData,
            });
        }
    }, [open, reset]);

    const textFieldStyle = {
        '& .MuiOutlinedInput-root': {
            borderRadius: 2,
        },
    };

    const handleFormSubmit = (data) => {
        onSubmit(data);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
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
                }}
            >
                Add New Charger
            </DialogTitle>
            <Box component="form" onSubmit={handleSubmit(handleFormSubmit)}>
                <DialogContent sx={{ pt: 3 }}>
                    <Grid container spacing={2.5} mt={0.5}>
                        <Grid item xs={12}>
                            <Controller
                                name="chargerId"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label="Charger ID *"
                                        placeholder="e.g., CHARGER_001"
                                        fullWidth
                                        error={!!errors.chargerId}
                                        helperText={errors.chargerId?.message}
                                        sx={textFieldStyle}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Controller
                                name="address"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label="Address"
                                        placeholder="e.g., Jaipur City Center, India"
                                        fullWidth
                                        error={!!errors.address}
                                        helperText={errors.address?.message}
                                        sx={textFieldStyle}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name="latitude"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label="Latitude"
                                        placeholder="e.g., 26.9124"
                                        type="number"
                                        inputProps={{ step: "any" }}
                                        fullWidth
                                        error={!!errors.latitude}
                                        helperText={errors.latitude?.message}
                                        sx={textFieldStyle}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name="longitude"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label="Longitude"
                                        placeholder="e.g., 75.7873"
                                        type="number"
                                        inputProps={{ step: "any" }}
                                        fullWidth
                                        error={!!errors.longitude}
                                        helperText={errors.longitude?.message}
                                        sx={textFieldStyle}
                                    />
                                )}
                            />
                        </Grid>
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
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name="capacityKw"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label="Capacity (kW)"
                                        placeholder="e.g., 45"
                                        type="number"
                                        inputProps={{ step: "any" }}
                                        fullWidth
                                        error={!!errors.capacityKw}
                                        helperText={errors.capacityKw?.message}
                                        sx={textFieldStyle}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name="firmware_version"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label="Firmware Version"
                                        placeholder="e.g., v1.5.0"
                                        fullWidth
                                        error={!!errors.firmware_version}
                                        helperText={errors.firmware_version?.message}
                                        sx={textFieldStyle}
                                    />
                                )}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
                    <Button
                        onClick={onClose}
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
                        disabled={isSubmitting}
                        startIcon={
                            isSubmitting ? (
                                <CircularProgress size={20} color="inherit" />
                            ) : (
                                <AddIcon />
                            )
                        }
                        sx={{
                            backgroundColor: '#16a34a',
                            borderRadius: 2,
                            px: 3,
                            fontWeight: 600,
                            textTransform: 'none',
                            boxShadow: '0 4px 14px rgba(22, 163, 74, 0.4)',
                            '&:hover': {
                                backgroundColor: '#15803d',
                            },
                            '&:disabled': {
                                backgroundColor: '#86efac',
                            },
                        }}
                    >
                        {isSubmitting ? 'Adding...' : 'Add Charger'}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}

