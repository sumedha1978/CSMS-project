import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    IconButton,
    Typography,
    CircularProgress,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import CloseIcon from '@mui/icons-material/Close';
import { getAllowedRolesForCreation } from '../../../utils/roleAccess';

const ROLE_LABELS = {
    SUPER_ADMIN: 'Super Administrator',
    COMPANY_ADMIN: 'Company Administrator',
    MANAGER: 'Manager',
    SUPPORT: 'Support',
    ENGINEER: 'Engineer',
    CUSTOMER: 'Customer',
};

const UserDialog = ({
    open,
    onClose,
    formData,
    setFormData,
    onSave,
    saving,
    editingUser
}) => {
    // Get allowed roles based on current user's role
    const allowedRoles = getAllowedRolesForCreation();

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: { borderRadius: 3 }
            }}
        >
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
                <Box display="flex" alignItems="center" gap={2}>
                    <PeopleIcon sx={{ color: '#2563eb' }} />
                    <Typography variant="h6" fontWeight={700}>
                        {editingUser ? 'Edit User' : 'Add New User'}
                    </Typography>
                </Box>
                <IconButton aria-label="action"  onClick={onClose} size="small" sx={{ color: '#64748b' }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={2} mt={2}>
                    <TextField
                        label="Full Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        fullWidth
                        size="small"
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />
                    <TextField
                        label="Email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        fullWidth
                        size="small"
                        disabled={!!editingUser} // Disable email editing
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />

                    {/* Only show password field when adding new user */}
                    {!editingUser && (
                        <TextField
                            label="Password"
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            fullWidth
                            size="small"
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                        />
                    )}

                    <TextField
                        label="Phone Number"
                        value={formData.phoneNumber}
                        onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                        fullWidth
                        size="small"
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                    />

                    <FormControl
                        fullWidth
                        size="small"
                        sx={{ gridColumn: editingUser ? 'span 2' : 'span 2' }}
                    >
                        <InputLabel>Role</InputLabel>
                        <Select inputProps={{ 'aria-label': 'Select option' }} 
                            value={formData.role}
                            label="Role"
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            sx={{ borderRadius: 2 }}
                        >
                            {allowedRoles.map(role => (
                                <MenuItem key={role} value={role}>
                                    {ROLE_LABELS[role] || role}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
            </DialogContent>
            <DialogActions sx={{ display: 'flex', justifyContent: 'space-evenly', px: 3, pb: 3 }}>
                <Button onClick={onClose} disabled={saving} sx={{ borderRadius: 2, }}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={onSave}
                    disabled={saving}
                    sx={{
                        borderRadius: 2,
                        backgroundColor: '#2563eb',
                        px: 3,
                        '&:hover': { backgroundColor: '#053fe0ff' },
                    }}
                >
                    {saving ? <CircularProgress size={20} color="inherit" /> : (editingUser ? 'Update User' : 'Add User')}
                </Button>
            </DialogActions>
        </Dialog >
    );
};

export default UserDialog;
