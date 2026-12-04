import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { siteService, decodeJwt, api } from '../services';
import toast from 'react-hot-toast';

export const SiteContext = createContext();

export const useSiteContext = () => useContext(SiteContext);

export const SiteProvider = ({ children }) => {
    const [sites, setSites] = useState([]);
    const [selectedSiteId, setSelectedSiteId] = useState(null);
    const [loadingSites, setLoadingSites] = useState(true);

    const fetchSites = useCallback(async () => {
        // Guard: don't fire any API calls if the user isn't logged in yet.
        // This prevents 403 errors on the login page.
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        if (!token || token === 'undefined' || token === 'null') {
            console.log('[SiteContext] No valid token — skipping site fetch (user not logged in).');
            setLoadingSites(false);
            return;
        }

        try {
            setLoadingSites(true);

            // Step 1: Get companyId from the stored JWT token
            let companyId = null;
            const decoded = decodeJwt(token);
            companyId = decoded?.companyId ?? decoded?.cid ?? null;
            console.log('[SiteContext] Decoded JWT companyId:', companyId, 'from decoded object:', decoded);
            
            // Fallback to network request if token doesn't have it
            if (!companyId) {
                try {
                    const meResponse = await api.get('/api/users/me');
                    const me = meResponse.data?.data ?? meResponse.data;
                    companyId = me?.companyId ?? me?.cid ?? null;
                    console.log('[SiteContext] Fallback /api/users/me companyId:', companyId, 'from object:', me);
                } catch (meErr) {
                    console.warn('[SiteContext] Could not fetch /api/users/me for companyId:', meErr);
                }
            }

            console.log('[SiteContext] Final resolved companyId before fetch:', companyId);

            // Step 2: Fetch sites using the correct endpoint
            const data = await siteService.getAllSites();
            const fetchedSites = data?.data?.content || data?.content || data?.data || data || [];
            console.log('[SiteContext] Fetched sites data:', fetchedSites);

            // Ensure it's an array
            const sitesArray = Array.isArray(fetchedSites) ? fetchedSites : [];
            sitesArray.length > 0 && setSites(sitesArray);

            if (sitesArray.length > 0) {
                const savedSiteId = localStorage.getItem('selectedSiteId');
                // Find if saved site still exists in the fetched list
                const savedSite = sitesArray.find(s => String(s.id) === savedSiteId || String(s.siteId) === savedSiteId);

                if (savedSite) {
                    setSelectedSiteId(savedSite.id || savedSite.siteId);
                } else if (savedSiteId === 'ALL') {
                    setSelectedSiteId('ALL');
                } else {
                    // Default: show all sites
                    setSelectedSiteId('ALL');
                    localStorage.setItem('selectedSiteId', 'ALL');
                }
            }
        } catch (error) {
            console.error("Failed to fetch sites:", error);
        } finally {
            setLoadingSites(false);
        }
    }, []);

    // Fetch on mount
    useEffect(() => {
        fetchSites();
    }, [fetchSites]);

    // Re-fetch when another part of the app writes a token (e.g. after login)
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === 'token' && e.newValue) {
                fetchSites();
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [fetchSites]);

    const changeSite = (siteId) => {
        setSelectedSiteId(siteId);
        if (siteId) {
            localStorage.setItem('selectedSiteId', siteId);
        } else {
            localStorage.removeItem('selectedSiteId');
        }
    };

    // Expose refreshSites so LoginForm can trigger it after login
    const refreshSites = fetchSites;

    const selectedSite = sites.find(s => s.id === selectedSiteId || s.siteId === selectedSiteId);

    const value = {
        sites,
        selectedSiteId,
        selectedSite,
        changeSite,
        refreshSites,
        loadingSites
    };

    return (
        <SiteContext.Provider value={value}>
            {children}
        </SiteContext.Provider>
    );
};
