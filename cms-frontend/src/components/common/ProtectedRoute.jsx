import { Navigate, useSearchParams } from 'react-router-dom';
import { canAccessRoute } from '../../utils/roleAccess';
import authService from '../../services/authService';
import toast from 'react-hot-toast';

/**
 * Protected Route component that checks if user has access based on role
 * Also validates that the JWT token is not expired
 * Redirects to login if user doesn't have permission or token is invalid
 */
const ProtectedRoute = ({ children, path }) => {
    const [searchParams] = useSearchParams();

    // Check for OAuth parameters in the URL
    const accessToken = searchParams.get('access_token');
    const oauthError = searchParams.get('error');

    if (oauthError) {
        toast.error(`Login failed: ${oauthError}`);
        return <Navigate to="/" replace />;
    }

    if (accessToken) {
        const success = authService.handleOAuthSuccess({
            token: accessToken,
            userId: searchParams.get('user_id'),
            email: searchParams.get('email'),
            name: searchParams.get('name'),
        });

        if (success) {
            toast.success('Login successful!');
            // Redirect to the same path but without query parameters for a clean URL
            return <Navigate to="/sites" replace />;
        } else {
            toast.error('Failed to process login information');
            return <Navigate to="/" replace />;
        }
    }

    // Check if user is logged in with a valid (non-expired) token
    const isAuthenticated = authService.isTokenValid();

    // If not authenticated or token expired, redirect to login
    if (!isAuthenticated) {
        // If they were previously logged in, flag that the session expired
        if (authService.isLoggedIn()) {
            sessionStorage.setItem('session_expired', 'true');
        }
        // Force logout to clear any stale session data
        authService.forceLogout();
        return <Navigate to="/" replace />;
    }

    // Check if user can access this route based on role
    if (!canAccessRoute(path)) {
        return <Navigate to="/sites" replace />;
    }

    return children;
};

export default ProtectedRoute;
