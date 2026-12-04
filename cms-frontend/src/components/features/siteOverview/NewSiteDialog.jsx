import * as React from "react";
import {
  Box,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  CircularProgress,
} from "@mui/material";
import useSiteForm from "../../../hooks/useSiteForm";
import SiteBasicInfoStep from "./siteFormSteps/SiteBasicInfoStep";
import SiteLocationStep from "./siteFormSteps/SiteLocationStep";
import SiteConfigurationStep from "./siteFormSteps/SiteConfigurationStep";
import SiteReviewStep from "./siteFormSteps/SiteReviewStep";

const steps = ["Basic Details", "Location", "Configuration", "Review & Submit"];

export default function NewSiteDialog({ open, onClose, onSubmit, submitting }) {
  const {
    activeStep,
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
  } = useSiteForm({ open, onSubmit, isEdit: false });

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <SiteBasicInfoStep
            siteData={siteData}
            errors={errors}
            handleChange={handleChange}
          />
        );
      case 1:
        return (
          <SiteLocationStep
            siteData={siteData}
            errors={errors}
            handleChange={handleChange}
            handleSearchLocation={handleSearchLocation}
            isSearching={isSearching}
            openAutocomplete={openAutocomplete}
            setOpenAutocomplete={setOpenAutocomplete}
            options={options}
            loadingSuggestions={loadingSuggestions}
            updateLocationFromSelection={updateLocationFromSelection}
            handleMapClick={handleMapClick}
            setSiteData={setSiteData}
            setErrors={setErrors}
          />
        );
      case 2:
        return (
          <SiteConfigurationStep
            siteData={siteData}
            errors={errors}
            handleChange={handleChange}
            setSiteData={setSiteData}
            isEdit={false}
          />
        );
      case 3:
        return <SiteReviewStep siteData={siteData} isEdit={false} />;
      default:
        return null;
    }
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
          height: "650px", // fixed dialog height
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        },
      }}
    >
      <DialogTitle
        sx={{
          fontWeight: 800,
          borderBottom: "1px solid #f1f5f9",
          py: 2,
          px: 3,
          color: "#0f172a",
        }}
      >
        Add New Charging Site
      </DialogTitle>
      <DialogContent
        sx={{
          p: 0,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            px: 3,
            pt: 2,
            pb: 1,
            borderBottom: "1px solid #f1f5f9",
          }}
        >
          <Stepper activeStep={activeStep}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel
                  StepIconProps={{
                    sx: {
                      "&.Mui-active": { color: "#6366f1" },
                      "&.Mui-completed": { color: "#10b981" },
                    },
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    {label}
                  </Typography>
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        <Box
          sx={{
            flex: 1,
            px: 3,
            py: 2,
            overflowY: "auto", // scrollbar here
            minHeight: 0,

            /* Custom scrollbar */
            "&::-webkit-scrollbar": {
              width: "6px",
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "#cbd5e1",
              borderRadius: "10px",
            },
          }}
        >
          {renderStepContent(activeStep)}
        </Box>
      </DialogContent>
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: "1px solid #f1f5f9",
          bgcolor: "#f8fafc",
        }}
      >
        <Button
          onClick={onClose}
          disabled={submitting}
          sx={{ color: "#64748b", textTransform: "none", fontWeight: 600 }}
        >
          Cancel
        </Button>
        <Box sx={{ flex: "1 1 auto" }} />
        <Button
          disabled={activeStep === 0 || submitting}
          onClick={handleBack}
          sx={{ textTransform: "none", fontWeight: 600 }}
        >
          Back
        </Button>
        <Button
          variant="contained"
          onClick={handleNext}
          disabled={submitting}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            borderRadius: 2,
            px: 2,
            py: 0.7,
            fontSize: "0.8rem",
          }}
        >
          {submitting ? (
            <CircularProgress size={20} color="inherit" />
          ) : activeStep === steps.length - 1 ? (
            "Submit Site"
          ) : (
            "Next"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
