import React, { useState, useEffect, useMemo } from 'react';
import { Box } from '@mui/material';
import toast from 'react-hot-toast';
import UserDialog from './UserDialog';
import DeleteConfirmDialog from './DeleteConfirmDialog';
import ResetPasswordDialog from './ResetPasswordDialog';
import UserHeader from './UserHeader';
import UserStatsCards from './UserStatsCards';
import UserTable from './UserTable';
import { calculateUserStats, getToggledStatus } from './userUtils';
import userService from '../../../services/users/userService';
import authService from '../../../services/authService';
import { handleApiError } from '../../../utils/errorHandler';
import { canDeleteUser, getDeletePermissionError, getAllowedRolesForCreation } from '../../../utils/roleAccess';

/** User Management Component */
export default function UserManagement() {
    // User data state
    const [users, setUsers] = useState([]); // Stats data
    const [paginatedUsers, setPaginatedUsers] = useState([]); // Page data
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Pagination state
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalElements, setTotalElements] = useState(0);

    // Dialog states
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [togglingStatus, setTogglingStatus] = useState(null);

    // Reset password dialog state
    const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
    const [resetPasswordUser, setResetPasswordUser] = useState(null);
    const [resettingPassword, setResettingPassword] = useState(false);

    // Form data for user dialog
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: '',
        phoneNumber: '',
    });

    // Fetch all for stats
    const fetchAllForStats = async () => {
        try {
            const data = await userService.getAllUsers();
            const userList = Array.isArray(data) ? data : (data?.data || []);
            setUsers(userList);
        } catch (error) {
            console.error('Failed to fetch user stats', error);
        }
    };

    // Fetch paginated users
    const fetchPage = async () => {
        setLoading(true);
        try {
            const payload = {
                page: page - 1, // API usually 0-indexed, UI is 1-indexed for UserTable
                size: rowsPerPage,
                keyword: searchQuery
            };
            const response = await userService.searchUsers(payload);
            setPaginatedUsers(response.content || []);
            setTotalElements(response.totalElements || 0);
        } catch (error) {
            handleApiError(error, 'Failed to fetch users page');
        } finally {
            setLoading(false);
        }
    };

    // Search debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchPage();
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery, page, rowsPerPage]);

    // Fetch on Mount
    useEffect(() => {
        fetchAllForStats();
    }, []);

    // Open user dialog
    const handleOpenDialog = (user = null) => {
        if (user) {
            setEditingUser(user);
            setFormData({ ...user, password: '' });
        } else {
            setEditingUser(null);
            const allowedRoles = getAllowedRolesForCreation();
            setFormData({
                name: '',
                email: '',
                password: '',
                role: allowedRoles[0] || 'ENGINEER',
                phoneNumber: '',
            });
        }
        setIsDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        setEditingUser(null);
    };

    // Save user
    const handleSave = async () => {
        setSaving(true);
        try {
            if (editingUser) {
                const updateData = {
                    name: formData.name,
                    role: formData.role,
                };
                await userService.updateUser(editingUser.id, updateData);

                if (formData.status !== editingUser.userStatus) {
                    await userService.updateUserStatus(editingUser.id, formData.status);
                }

                toast.success('User updated successfully');
                fetchAllForStats();
                fetchPage();
            } else {
                const newUserData = {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    role: formData.role,
                    phoneNumber: formData.phoneNumber,
                };

                if (!newUserData.name || !newUserData.email || !newUserData.password || !newUserData.role || !newUserData.phoneNumber) {
                    toast.error('Please fill in all required fields');
                    setSaving(false);
                    return;
                }

                await userService.createUser(newUserData);
                toast.success('User created successfully');
                fetchAllForStats();
                fetchPage();
            }
        } catch (error) {
            handleApiError(error, 'Failed to save user');
        } finally {
            setSaving(false);
            handleCloseDialog();
        }
    };

    // Handle delete
    const handleDeleteClick = (user) => {
        if (!canDeleteUser(user.role)) {
            toast.error(getDeletePermissionError(user.role), {
                icon: '⛔',
                duration: 4000,
            });
            return;
        }
        setSelectedUserId(user.id);
        setIsDeleteDialogOpen(true);
    };

    // Confirm delete
    const handleDelete = async () => {
        try {
            await userService.deleteUser(selectedUserId);
            toast.success('User deleted successfully');
            fetchAllForStats();
            fetchPage();
        } catch (error) {
            handleApiError(error, 'Failed to delete user');
        } finally {
            setIsDeleteDialogOpen(false);
            setSelectedUserId(null);
        }
    };

    // Status toggle
    const handleStatusToggle = async (user) => {
        const currentUserId = authService.getUserId();

        if (String(user.id) === String(currentUserId)) {
            toast.error("You cannot change your own status", {
                icon: '⚠️',
                duration: 3000,
            });
            return;
        }

        const oldStatus = user.userStatus;
        const newStatus = getToggledStatus(oldStatus);

        const updateUserInList = (list, userId, updatedStatus) => 
            list.map(userItem =>
                userItem.id === userId ? { ...userItem, userStatus: updatedStatus } : userItem
            );

        // Optimistic update for both stats and table
        setUsers(prevUsers => updateUserInList(prevUsers, user.id, newStatus));
        setPaginatedUsers(prevPaginated => updateUserInList(prevPaginated, user.id, newStatus));

        setTogglingStatus(user.id);
        try {
            await userService.updateUserStatus(user.id, newStatus);
            toast.success(`User status changed to ${newStatus}`, {
                duration: 2000,
            });
        } catch (error) {
            // Revert on error
            setUsers(prevUsers => updateUserInList(prevUsers, user.id, oldStatus));
            setPaginatedUsers(prevPaginated => updateUserInList(prevPaginated, user.id, oldStatus));
            handleApiError(error, 'Failed to update status');
        } finally {
            setTogglingStatus(null);
        }
    };

    // Reset password click
    const handleResetPasswordClick = (user) => {
        setResetPasswordUser(user);
        setIsResetPasswordOpen(true);
    };

    // Submit password reset
    const handleResetPassword = async (newPassword) => {
        if (!resetPasswordUser) return;

        setResettingPassword(true);
        try {
            await userService.resetPassword(resetPasswordUser.email, newPassword);
            toast.success(`Password reset successfully for ${resetPasswordUser.name || resetPasswordUser.email}`);
            setIsResetPasswordOpen(false);
            setResetPasswordUser(null);
        } catch (error) {
            handleApiError(error, 'Failed to reset password');
        } finally {
            setResettingPassword(false);
        }
    };

    // Computed stats
    const userStats = useMemo(() => ({ ...calculateUserStats(users), totalUsers: users.length }), [users]);

    return (
        <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Header */}
            <UserHeader onAddClick={() => handleOpenDialog()} />

            {/* Summary KPI Cards */}
            <UserStatsCards stats={userStats} />

            {/* Users Table */}
            <UserTable
                users={paginatedUsers}
                loading={loading}
                searchQuery={searchQuery}
                onSearchChange={(searchValue) => { setSearchQuery(searchValue); setPage(1); }}
                page={page}
                rowsPerPage={rowsPerPage}
                totalElements={totalElements}
                onPageChange={setPage}
                onRowsPerPageChange={(size) => { setRowsPerPage(size); setPage(1); }}
                onEditUser={handleOpenDialog}
                onDeleteUser={handleDeleteClick}
                onStatusToggle={handleStatusToggle}
                onResetPassword={handleResetPasswordClick}
                togglingStatus={togglingStatus}
            />

            {/* User Dialog */}
            <UserDialog
                open={isDialogOpen}
                onClose={handleCloseDialog}
                formData={formData}
                setFormData={setFormData}
                onSave={handleSave}
                saving={saving}
                editingUser={editingUser}
            />

            {/* Delete Confirmation Dialog */}
            <DeleteConfirmDialog
                open={isDeleteDialogOpen}
                onClose={() => setIsDeleteDialogOpen(false)}
                onConfirm={handleDelete}
            />

            {/* Reset Password Dialog */}
            <ResetPasswordDialog
                open={isResetPasswordOpen}
                onClose={() => {
                    setIsResetPasswordOpen(false);
                    setResetPasswordUser(null);
                }}
                onSubmit={handleResetPassword}
                saving={resettingPassword}
                userName={resetPasswordUser?.name || resetPasswordUser?.email}
            />
        </Box>
    );
}
