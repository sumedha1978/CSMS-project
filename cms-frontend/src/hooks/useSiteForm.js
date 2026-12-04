import { useState, useEffect } from "react";
import {
  validateEmail,
  validatePhone,
  validateRequired,
  validateName,
  validateSiteCode,
  validateZipCode,
} from "../utils/validation";

const countryToDefaults = {
  'in': { timezone: 'Asia/Kolkata', currency: 'INR' },
  'us': { timezone: 'America/New_York', currency: 'USD' },
  'gb': { timezone: 'Europe/London', currency: 'GBP' },
  'de': { timezone: 'Europe/Berlin', currency: 'EUR' },
  'fr': { timezone: 'Europe/Paris', currency: 'EUR' },
  'ae': { timezone: 'Asia/Dubai', currency: 'AED' },
  'sg': { timezone: 'Asia/Singapore', currency: 'SGD' },
};

const defaultSiteData = {
  siteName: "",
  siteCode: "",
  siteType: "",
  operatorName: "",
  description: "",
  contactName: "",
  contactEmail: "",
  phoneNumber: "",
  alternativeContactPhone: "",
  address: "",
  city: "",
  state: "",
  zipCode: "",
  country: "",
  countryCode: "",
  latitude: "",
  longitude: "",
  maxSitePowerW: "",
  chargingProfile: "",
  timezone: "Asia/Kolkata",
  currency: "INR",
  defaultTime: "00:00",
  defaultDate: new Date().toISOString().split('T')[0],
  publicAccess: false,
  allowingRoaming: false,
  permissionRequired: true,
  autoPublish: false,
};

export default function useSiteForm({ open, onSubmit, initialData = null, isEdit = false }) {
  const [activeStep, setActiveStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [isSearching, setIsSearching] = useState(false);
  const [options, setOptions] = useState([]);
  const [openAutocomplete, setOpenAutocomplete] = useState(false);
  const [siteData, setSiteData] = useState(defaultSiteData);

  // Initialize or Reset Site Data
  useEffect(() => {
    if (open) {
      if (isEdit && initialData) {
        setSiteData({
          siteName: initialData.siteName || initialData.name || "",
          siteCode: initialData.siteCode || initialData.id || "",
          siteType: initialData.siteType || "",
          operatorName: initialData.operatorType || initialData.operator || "",
          description: initialData.description || "",
          contactName: initialData.primaryContactName || "",
          contactEmail: initialData.emailAddress || "",
          phoneNumber: initialData.phoneNumber || "",
          alternativeContactPhone: initialData.alternativeContact || "",
          address: initialData.address?.addressLine || (typeof initialData.address === 'string' ? initialData.address : ""),
          city: initialData.address?.city || "",
          state: initialData.address?.state || "",
          zipCode: initialData.address?.postalCode || "",
          country: initialData.address?.country || "",
          countryCode: initialData.address?.countryCode || "",
          latitude: initialData.address?.latitude || initialData.latitude || "",
          longitude: initialData.address?.longitude || initialData.longitude || "",
          timezone: initialData.timezone || "Asia/Kolkata",
          currency: initialData.currency || "INR",
          defaultTime: initialData.defaultTime || "00:00",
          defaultDate: initialData.defaultDate || (initialData.commissionDate || initialData.createdAt || "").split('T')[0] || new Date().toISOString().split('T')[0],
          publicAccess: initialData.publicAccess || false,
          allowingRoaming: initialData.allowingRoaming || false,
          permissionRequired: initialData.permissionRequired !== false,
          autoPublish: initialData.autoPublish || false,
        });
      } else {
        setSiteData({
          ...defaultSiteData,
          defaultTime: new Date().toTimeString().slice(0, 5),
          defaultDate: new Date().toISOString().split('T')[0],
        });
      }
      setActiveStep(0);
      setErrors({});
    }
  }, [open, initialData, isEdit]);

  const loadingSuggestions =
    openAutocomplete && options.length === 0 && siteData.address.length > 2;

  // Address suggestions lookup (Nominatim API)
  useEffect(() => {
    let active = true;

    if (siteData.address.length < 3) {
      setOptions([]);
      return undefined;
    }

    const fetchSuggestions = async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            siteData.address,
          )}&addressdetails=1&limit=5`,
        );
        const data = await response.json();
        if (active) {
          setOptions(data || []);

          // Auto-extract zip code if Nominatim returns it
          if (data && data.length > 0) {
            const firstPostcode = data.find((d) => d.address && d.address.postcode)?.address.postcode;
            if (firstPostcode && !siteData.zipCode) {
              setSiteData((prev) => ({ ...prev, zipCode: firstPostcode }));
            }
          }
        }
      } catch (error) {
        console.error("Error fetching suggestions:", error);
      }
    };

    const timer = setTimeout(() => {
      fetchSuggestions();

      // Manual regex fallback
      const zipMatch = siteData.address.match(/\b\d{5,6}\b/);
      if (zipMatch && !siteData.zipCode) {
        setSiteData((prev) => ({ ...prev, zipCode: zipMatch[0] }));
      }
    }, 500);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [siteData.address]);

  // Update Location from Map Selection
  const handleMapClick = async (latlng) => {
    const lat = latlng.lat.toFixed(6);
    const lon = latlng.lng.toFixed(6);

    setSiteData((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lon,
    }));

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`,
      );
      const data = await response.json();
      if (data && data.address) {
        const addr = data.address;
        const cCode = addr.country_code?.toLowerCase() || "";
        const defaults = countryToDefaults[cCode] || {};

        setSiteData((prev) => ({
          ...prev,
          address: data.display_name || "",
          city:
            addr.city ||
            addr.town ||
            addr.municipality ||
            (addr.city_district ? addr.city_district.replace(/ (City )?Subdistrict$/i, "") : "") ||
            (addr.state_district ? addr.state_district.replace(/ District$/i, "") : "") ||
            addr.village ||
            addr.suburb ||
            "",
          state: addr.state || "",
          country: addr.country || "",
          countryCode: cCode,
          zipCode: addr.postcode || "",
          timezone: defaults.timezone || prev.timezone,
          currency: defaults.currency || prev.currency,
        }));

        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.address;
          delete newErrors.city;
          delete newErrors.state;
          delete newErrors.country;
          delete newErrors.zipCode;
          return newErrors;
        });
      }
    } catch (error) {
      console.error("Reverse geocoding failed:", error);
    }
  };

  // Search Address Location
  const handleSearchLocation = async () => {
    if (!siteData.address) return;

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          siteData.address,
        )}&addressdetails=1`,
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const result = data[0];
        updateLocationFromSelection(result);
      }
    } catch (error) {
      console.error("Location search failed:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const updateLocationFromSelection = (result) => {
    if (!result) return;
    const addr = result.address || {};
    const cCode = addr.country_code?.toLowerCase() || "";
    const defaults = countryToDefaults[cCode] || {};
    const postcode = addr.postcode || addr.postal_code || "";

    setSiteData((prev) => ({
      ...prev,
      latitude: Number(result.lat).toFixed(6),
      longitude: Number(result.lon).toFixed(6),
      address: result.display_name || "",
      city:
        addr.city ||
        addr.town ||
        addr.municipality ||
        (addr.city_district ? addr.city_district.replace(/ (City )?Subdistrict$/i, "") : "") ||
        (addr.state_district ? addr.state_district.replace(/ District$/i, "") : "") ||
        addr.village ||
        addr.suburb ||
        "",
      state: addr.state || "",
      country: addr.country || "",
      countryCode: cCode,
      zipCode: postcode,
      timezone: defaults.timezone || prev.timezone,
      currency: defaults.currency || prev.currency,
    }));

    setErrors((prev) => {
      const newErrors = { ...prev };
      ["address", "city", "state", "country", "zipCode"].forEach((f) => delete newErrors[f]);
      return newErrors;
    });
  };

  // Change Field Handler
  const handleChange = (field) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setSiteData((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Validate Step Fields
  const validateStep = (step) => {
    const newErrors = {};

    if (step === 0) {
      const siteNameErr = validateRequired(siteData.siteName, "Site Name");
      if (siteNameErr) newErrors.siteName = siteNameErr;

      const siteCodeErr = validateSiteCode(siteData.siteCode);
      if (siteCodeErr) newErrors.siteCode = siteCodeErr;

      const siteTypeErr = validateRequired(siteData.siteType, "Site Type");
      if (siteTypeErr) newErrors.siteType = siteTypeErr;

      const operatorErr = validateRequired(siteData.operatorName, "Operator");
      if (operatorErr) newErrors.operatorName = operatorErr;

      const contactNameErr = validateName(siteData.contactName, "Contact Name");
      if (contactNameErr) newErrors.contactName = contactNameErr;

      const emailError = validateEmail(siteData.contactEmail);
      if (emailError) newErrors.contactEmail = emailError;

      const phoneError = validatePhone(siteData.phoneNumber);
      if (phoneError) newErrors.phoneNumber = phoneError;
    } else if (step === 1) {
      const addressErr = validateRequired(siteData.address, "Address");
      if (addressErr) newErrors.address = addressErr;

      const cityErr = validateRequired(siteData.city, "City");
      if (cityErr) newErrors.city = cityErr;

      const stateErr = validateRequired(siteData.state, "State");
      if (stateErr) newErrors.state = stateErr;

      const zipErr = validateZipCode(siteData.zipCode);
      if (zipErr) newErrors.zipCode = zipErr;

      const countryErr = validateRequired(siteData.country, "Country");
      if (countryErr) newErrors.country = countryErr;
    } else if (step === 2) {
      // Validate configuration step (only NewSiteDialog validates this step currently, but good for both)
      const timezoneErr = validateRequired(siteData.timezone, "Timezone");
      if (timezoneErr) newErrors.timezone = timezoneErr;

      const currencyErr = validateRequired(siteData.currency, "Currency");
      if (currencyErr) newErrors.currency = currencyErr;

      if (!isEdit) {
        const defaultTimeErr = validateRequired(siteData.defaultTime, "Default Time");
        if (defaultTimeErr) newErrors.defaultTime = defaultTimeErr;

        const defaultDateErr = validateRequired(siteData.defaultDate, "Default Date");
        if (defaultDateErr) newErrors.defaultDate = defaultDateErr;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(activeStep)) return;

    if (activeStep === 3) {
      onSubmit(siteData);
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
    setErrors({});
  };

  return {
    activeStep,
    setActiveStep,
    errors,
    setErrors,
    isSearching,
    options,
    openAutocomplete,
    setOpenAutocomplete,
    siteData,
    setSiteData,
    loadingSuggestions,
    handleMapClick,
    handleSearchLocation,
    updateLocationFromSelection,
    handleChange,
    handleNext,
    handleBack,
  };
}
