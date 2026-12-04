import {
    Box,
    Card,
    Typography,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    InputAdornment,
    Chip,
    Avatar,
    IconButton,
    CircularProgress,
    Switch,
    Tooltip,
    TablePagination,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ShieldIcon from '@mui/icons-material/Security';
import LockResetIcon from '@mui/icons-material/LockReset';
import { cardStyle, tableHeaderStyle, ROLE_CONFIG } from './userConstants';
import { getUserInitials, isUserActive } from './userUtils';

/**
 * User table component for displaying all users
 */
export default function UserTable({
    users,
    loading,
    searchQuery,
    onSearchChange,
    onEditUser,
    onDeleteUser,
    onStatusToggle,
    onResetPassword,
    togglingStatus,
    page,
    rowsPerPage,
    totalElements,
    onPageChange,
    onRowsPerPageChange,
}) {
    return (
        <Card className="animate-fade-in-up stagger-5" sx={{ ...cardStyle, overflow: 'visible' }}>
            {/* Table Header with Search */}
            <Box sx={{ p: 2.5, borderBottom: '1px solid #e2e8f0' }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                        <Typography sx={{ fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' }}>
                            All Users
                        </Typography>
                        <Typography sx={{ fontSize: '0.73rem', color: '#64748b' }}>
                            {totalElements} users found
                        </Typography>
                    </Box>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            backgroundColor: '#f1f5f9',
                            borderRadius: '10px',
                            px: 1.5,
                            py: 0.5,
                            width: 280,
                            border: '1px solid transparent',
                            transition: 'all 0.25s ease',
                            '&:focus-within': {
                                backgroundColor: '#fff',
                                borderColor: '#2563eb',
                                boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)',
                            },
                        }}
                    >
                        <SearchIcon sx={{ color: '#64748b', fontSize: 18, mr: 0.8 }} />
                        <TextField
                            variant="standard"
                            placeholder="Search users..."
                            size="small"
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                            InputProps={{ disableUnderline: true }}
                            sx={{
                                flex: 1,
                                '& .MuiInputBase-input': {
                                    fontSize: '0.82rem',
                                    padding: '4px 0',
                                    color: '#0f172a',
                                },
                            }}
                        />
                    </Box>
                </Box>
            </Box>

            {/* Table Content */}
            <TableContainer>
                <Table sx={{ minWidth: 900 }}>
                    <TableHead>
                        <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                            <TableCell scope="col" component="th"  sx={tableHeaderStyle}>Operator ID</TableCell>
                            <TableCell scope="col" component="th"  sx={tableHeaderStyle}>Name</TableCell>
                            <TableCell scope="col" component="th"  sx={tableHeaderStyle}>Email</TableCell>
                            <TableCell scope="col" component="th"  sx={tableHeaderStyle}>Status</TableCell>
                            <TableCell scope="col" component="th"  sx={tableHeaderStyle}>Role</TableCell>
                            <TableCell scope="col" component="th"  align="center" sx={tableHeaderStyle}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                                    <CircularProgress size={40} />
                                </TableCell>
                            </TableRow>
                        ) : users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 8, color: '#64748b' }}>
                                    No users found
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map((user, index) => (
                                <TableRow
                                    key={user.id}
                                    className={`animate-fade-in stagger-${Math.min(index + 1, 8)}`}
                                    sx={{
                                        transition: 'all 0.2s ease',
                                        '&:hover': { backgroundColor: '#f8fafc' },
                                    }}
                                >
                                    {/* Operator ID */}
                                    <TableCell sx={{ color: '#0e0f0fff', fontWeight: 600 }}>
                                        {user.operatorId || user.id}
                                    </TableCell>

                                    {/* Name with Avatar */}
                                    <TableCell>
                                        <Box display="flex" alignItems="center" gap={1.5}>
                                            <Avatar
                                                sx={{
                                                    width: 36,
                                                    height: 36,
                                                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                                                    fontWeight: 600,
                                                    fontSize: 14,
                                                }}
                                            >
                                                {getUserInitials(user)}
                                            </Avatar>
                                            <Typography fontWeight={600} color="#0f172a">
                                                {user.name || user.username}
                                            </Typography>
                                        </Box>
                                    </TableCell>

                                    {/* Email */}
                                    <TableCell sx={{ color: '#64748b' }}>
                                        {user.email}
                                    </TableCell>

                                    {/* Status Toggle */}
                                    <TableCell>
                                        <Tooltip
                                            title={`Click to ${isUserActive(user.userStatus) ? 'deactivate' : 'activate'} user`}
                                        >
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <Switch inputProps={{ 'aria-label': 'Toggle' }} 
                                                    checked={isUserActive(user.userStatus)}
                                                    onChange={() => onStatusToggle(user)}
                                                    disabled={togglingStatus === user.id}
                                                    size="small"
                                                    sx={{
                                                        transition: 'all 0.3s ease',
                                                        '& .MuiSwitch-switchBase': {
                                                            transition: 'all 0.3s ease',
                                                        },
                                                        '& .MuiSwitch-switchBase.Mui-checked': {
                                                            color: '#22c55e',
                                                        },
                                                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                                            backgroundColor: '#22c55e',
                                                            opacity: 1,
                                                        },
                                                        '& .MuiSwitch-track': {
                                                            backgroundColor: '#ef4444',
                                                            opacity: 1,
                                                            transition: 'background-color 0.3s ease',
                                                        },
                                                    }}
                                                />
                                                <Chip
                                                    label={user.userStatus?.toUpperCase()}
                                                    size="small"
                                                    sx={{
                                                        fontWeight: 600,
                                                        fontSize: '0.7rem',
                                                        height: 22,
                                                        minWidth: 70,
                                                        transition: 'all 0.3s ease',
                                                        ...(isUserActive(user.userStatus)
                                                            ? { backgroundColor: '#dcfce7', color: '#166534' }
                                                            : { backgroundColor: '#fee2e2', color: '#991b1b' }),
                                                    }}
                                                />
                                                {togglingStatus === user.id && (
                                                    <CircularProgress size={16} sx={{ color: '#64748b' }} />
                                                )}
                                            </Box>
                                        </Tooltip>
                                    </TableCell>

                                    {/* Role */}
                                    <TableCell>
                                        <Chip
                                            icon={ROLE_CONFIG[user.role]?.showShieldIcon ? <ShieldIcon sx={{ fontSize: 15 }} /> : undefined}
                                            label={ROLE_CONFIG[user.role]?.label || user.role}
                                            size="small"
                                            sx={{
                                                fontWeight: 600,
                                                backgroundColor: ROLE_CONFIG[user.role]?.backgroundColor || '#dbeafe',
                                                color: ROLE_CONFIG[user.role]?.color || '#1e40af',
                                            }}
                                        />
                                    </TableCell>

                                    {/* Actions */}
                                    <TableCell align="center">
                                        <Tooltip title="Edit User">
                                            <IconButton aria-label="action" 
                                                size="small"
                                                onClick={() => onEditUser(user)}
                                                sx={{
                                                    color: '#2563eb',
                                                    transition: 'all 0.2s ease',
                                                    '&:hover': { backgroundColor: '#dbeafe', transform: 'scale(1.1)' },
                                                }}
                                            >
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Reset Password">
                                            <IconButton aria-label="action" 
                                                size="small"
                                                onClick={() => onResetPassword(user)}
                                                sx={{
                                                    color: '#f59e0b',
                                                    '&:hover': { backgroundColor: '#fef3c7' },
                                                }}
                                            >
                                                <LockResetIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete User">
                                            <IconButton aria-label="action" 
                                                size="small"
                                                onClick={() => onDeleteUser(user)}
                                                sx={{
                                                    color: '#dc2626',
                                                    '&:hover': { backgroundColor: '#fef2f2' },
                                                }}
                                            >
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Pagination Controls */}
            <TablePagination
                rowsPerPageOptions={[5, 10, 25, 50]}
                component="div"
                count={totalElements}
                rowsPerPage={rowsPerPage}
                page={page - 1}
                onPageChange={(e, newPage) => onPageChange(newPage + 1)}
                onRowsPerPageChange={(e) => onRowsPerPageChange(parseInt(e.target.value, 10))}
                sx={{
                    borderTop: '1px solid #e2e8f0',
                    '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                        mb: 0,
                        color: '#64748b',
                    },
                }}
            />
        </Card>
    );
}
