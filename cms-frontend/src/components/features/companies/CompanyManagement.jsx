import React, { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Stack,
  Divider,
  Button,
  Paper,
  Modal,
  Backdrop,
  Fade,
  TextField,
  TextareaAutosize
} from '@mui/material'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import GroupsIcon from '@mui/icons-material/Groups'
import SettingsIcon from '@mui/icons-material/Settings'
import EmailIcon from '@mui/icons-material/Email'
import LocalPhoneIcon from '@mui/icons-material/LocalPhone'
import LanguageIcon from '@mui/icons-material/Language'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import EvStationIcon from '@mui/icons-material/EvStation'
import PeopleIcon from '@mui/icons-material/People'
import PhoneIcon from '@mui/icons-material/Phone'
import ApartmentIcon from '@mui/icons-material/Apartment'
import BusinessIcon from '@mui/icons-material/Business'
import { styled } from '@mui/material/styles'
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import toast from 'react-hot-toast'
import { data } from 'react-router-dom'
import { z } from 'zod'
import CompanyRegistrationForm from './CompanyRegistrationForm'
import CleaningServices from '@mui/icons-material/CleaningServices';
import ShieldOutlined from '@mui/icons-material/ShieldOutlined';
import { CARD_STYLE } from '../../../config/constants'
import { companyService, userService } from '../../../services'

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(2),
  textAlign: 'center',
  color: (theme.vars ?? theme).palette.text.secondary,
  ...theme.applyStyles('dark', {
    backgroundColor: '#1A2027'
  })
}))

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2)
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1)
  }
}))

const staticData = {
  username: 'Allygrow',
  password: 'wefaf%1221',
  email: 'sdf@gmail.com',
  contact: '1236547896',
  address: 'pune',
  about: 'data about company '
}

const CompanyManagement = () => {
  const [alignment, setAlignment] = useState('overview')
  const [open, setOpen] = React.useState(false)
  const [companyId, setCompanyId] = useState(null)
  const [loading, setLoading] = useState(true)

  const cards = [
    {
      key: 'TotalUser',
      label: 'Total User',
      color: '#2563eb',
      gradient: 'linear-gradient(135deg, #2563eb, #3b82f6)',
      Icon: PeopleIcon
    },
    {
      key: 'ActiveLocations',
      label: 'Active Locations',
      color: '#2563eb',
      gradient: 'linear-gradient(135deg, #2563eb, #3b82f6)',
      Icon: LocationOnIcon
    },
    {
      key: 'TeamMembers',
      label: 'Team Members',
      color: '#2563eb',
      gradient: 'linear-gradient(135deg, #2563eb, #3b82f6)',
      Icon: GroupsIcon
    },
    {
      key: 'MonthlyRevenue',
      label: 'Monthly Revenue',
      color: '#2563eb',
      gradient: 'linear-gradient(135deg, #2563eb, #3b82f6)',
      Icon: ApartmentIcon
    }
  ]
  const stats = {
    TotalUser: 45,
    ActiveLocations: 12,
    TeamMembers: 5,
    MonthlyRevenue: '$45.2k'
  }

  const handleOpen = () => {
    setFormData(staticData)
    setOpen(true)
  }
  const handleClose = () => setOpen(false)
  const [errors, setErrors] = useState({})
  const [alertOpen, setAlertOpen] = useState(false)

  const formSchema = z.object({
    username: z.string().min(1, 'Company name is required'),
    email: z.string().email('Enter a valid email'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])/,
        'Include letters, numbers & symbols'
      ),
    contact: z
      .string()
      .regex(/^\d{10,}$/, 'Contact must be at least 10 digits & numbers only'),
    address: z.string().min(1, 'Address is required'),
    about: z.string().optional()
  })
  const validate = () => {
    const result = formSchema.safeParse(formData)

    if (!result.success) {
      const newErrors = {}
      result.error.issues.forEach(issue => {
        newErrors[issue.path[0]] = issue.message
      })
      setErrors(newErrors)
      return false
    }
    setErrors({})
    return true
  }
  const cardStyle = {
    borderRadius: 3,
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    transition: 'all 0.3s ease',
    border: '1px solid #e2e8f0'
  }
  const [savedData, setSavedData] = useState(staticData)
  const [formData, setFormData] = useState(savedData)

  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        setLoading(true)
        const user = await userService.getCurrentUser()
        const cid = user.companyId || user.cid || 1 // fallback to 1 if not found
        setCompanyId(cid)

        const company = await companyService.getCompanyById(cid)
        if (company) {
          const formattedData = {
            id: company.id,
            username: company.name || company.companyName || staticData.username,
            email: company.email || staticData.email,
            contact: company.contact || company.phoneNumber || staticData.contact,
            address: company.address || staticData.address,
            about: company.about || company.description || staticData.about,
            taxId: company.taxId || 'EIN 12-3456789',
            founded: company.founded || '2020',
            size: company.size || '50–100 employees',
            ...company
          }
          setSavedData(formattedData)
          setFormData(formattedData)
        }
      } catch (err) {
        console.error('Failed to fetch company data', err)
        toast.error('Failed to load company details')
      } finally {
        setLoading(false)
      }
    }
    fetchCompanyData()
  }, [])

  const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    borderRadius: 8,
    p: 4
  }
  const [submittedData, setSubmittedData] = useState(null)
  
  const handleSaveFromChild = async (updatedData) => {
    try {
      if (companyId) {
        // Map the form fields back to the expected API payload
        const payload = {
          ...savedData, // keep existing fields
          name: updatedData.username,
          email: updatedData.email,
          contact: updatedData.contact,
          address: updatedData.address,
          description: updatedData.about
        }
        
        await companyService.updateCompany(companyId, payload)
        setSavedData({ ...savedData, ...updatedData })
        toast.success("Company details updated successfully!")
        setOpen(false)
      }
    } catch (err) {
      console.error("Failed to update company", err)
      toast.error("Failed to update company details")
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Typography>Loading company details...</Typography>
      </Box>
    )
  }

  return (
    <>
      <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Header */}
        <Box>
          <Typography variant='h4' sx={{ fontWeight: 800, color: '#0f172a' }}>
            Company Management Portal
          </Typography>
          <Typography sx={{ color: '#64748b', fontSize: '0.875rem' }}>
            Manage companies and organizations
          </Typography>
        </Box>
        <ToggleButtonGroup
          color='primary'
          value={alignment}
          exclusive
          onChange={(event, newValue) => {
            if (newValue !== null) {
              setAlignment(newValue)
            }
          }}
          aria-label='Platform'
          sx={{ display: 'flex', gap: 2 }}
        >
          <ToggleButton value='overview' sx={{ flex: 1 }}>
            <CalendarMonthIcon sx={{ mr: 1 }} /> Overview
          </ToggleButton>
          <ToggleButton value='team' sx={{ flex: 1 }}>
            <GroupsIcon sx={{ mr: 1 }} /> Team
          </ToggleButton>
          <ToggleButton value='settings' sx={{ flex: 1 }}>
            <SettingsIcon sx={{ mr: 1 }} /> Settings
          </ToggleButton>
        </ToggleButtonGroup>

        {alignment === 'overview' && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(4, 1fr)'
              },
              gap: { xs: 1.5, md: 2 }
            }}
          >
            {cards.map(({ key, label, color, gradient, Icon, pulse }, i) => (
              <Card
                key={key}
                className={`animate-fade-in-up stagger-${i + 1}`}
                sx={{
                  ...CARD_STYLE,
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    boxShadow: '0 8px 30px rgba(0,0,0,0.1)'
                  },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    background: gradient
                  }
                }}
              >
                <CardContent sx={{ p: 2.5, pb: '20px !important' }}>
                  <Box
                    display='flex'
                    justifyContent='space-between'
                    alignItems='flex-start'
                  >
                    <Box>
                      <Typography
                        sx={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          color: '#64748b',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          mb: 0.5
                        }}
                      >
                        {label}
                      </Typography>
                      <Typography
                        sx={{
                          fontWeight: 800,
                          color,
                          fontSize: '1.8rem',
                          lineHeight: 1.1,
                          letterSpacing: '-0.02em'
                        }}
                      >
                        {' '}
                        {stats[key]}
                      </Typography>
                    </Box>
                    <Box
                      className={
                        pulse && stats[key] > 0 ? 'animate-pulse-red' : ''
                      }
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        background: `${color}10`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'transform 0.3s ease',
                        '&:hover': { transform: 'rotate(8deg) scale(1.1)' }
                      }}
                    >
                      <Icon sx={{ fontSize: 24, color }} />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
        <Box
          display='flex'
          flexDirection={{ xs: 'column', sm: 'row' }}
          justifyContent='space-between'
          alignItems={{ xs: 'stretch', sm: 'center' }}
          gap={2}
          sx={{ width: '100%', boxSizing: 'border-box' }}
        >
          <Card
            sx={{
              ...cardStyle,
              display: 'absolute',
              flexDirection: 'column',
              width: '100%',
              height: '100%',
              overflowY: 'auto',
              margin: '0 auto',
              boxSizing: 'border-box',
              p: { xs: 2, md: 3 }
            }}
          >
            <Box
              sx={{
                p: { xs: 2, md: 3 },
                width: '100%',
                overflowY: 'auto',
                overflow: 'hidden'
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  backgroundColor: '#1976d2',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: 2,
                  borderRadius: 2,
                  overflowY: 'auto'
                }}
              >
                {/* Left side: Logo + Text */}
                <Box display='flex' alignItems='center' gap={2} overflow='auto'>
                  <BusinessIcon sx={{ fontSize: 40, color: 'white' }} />
                  <Box>
                    <Typography variant='h6' fontWeight={700}>
                      {savedData.username}
                    </Typography>
                    <Typography variant='body'>
                      Charging the Future of Transportation
                    </Typography>
                  </Box>
                </Box>

                {/* Right side: Edit button */}
                <Button
                  onClick={handleOpen}
                  variant='contained'
                  sx={{
                    backgroundColor: 'white',
                    color: '#1976d2',
                    textTransform: 'none',
                    fontWeight: 600,
                    '&:hover': { backgroundColor: '#f0f0f0' }
                  }}
                >
                  Edit <AutoFixHighIcon />
                </Button>
                <BootstrapDialog
                  onClose={handleClose}
                  aria-labelledby='customized-dialog-title'
                  open={open}
                >
                  <Box sx={{ position: 'relative', paddingTop: '48px' }}>
                    <IconButton
                      aria-label='close'
                      onClick={handleClose}
                      sx={theme => ({
                        position: 'absolute',
                        right: 8,
                        top: 2,
                        color: theme.palette.grey[500]
                      })}
                    >
                      <CloseIcon />
                    </IconButton>
                  </Box>
                  <CompanyRegistrationForm
                    onSave={handleSaveFromChild}
                    savedData={savedData}
                    handleClose={() => setOpen(false)}
                    open={open}
                  />
                </BootstrapDialog>
              </Box>
              <Dialog open={alertOpen} onClose={() => setAlertOpen(false)}>
                <DialogTitle>Work Done</DialogTitle>
                <DialogContent>
                  Your changes have been saved successfully!
                </DialogContent>
                <DialogActions>
                  <Button onClick={() => setAlertOpen(false)} autoFocus>
                    OK
                  </Button>
                </DialogActions>
              </Dialog>
              <Box sx={{ p: { xs: 2, md: 3 } }}>
                <Typography variant='subtitle' fontWeight={700}>
                  About
                </Typography>
                <Typography color='text.secondary'>
                  {savedData.about || 'Leading provider of EV charging infrastructure and management solutions...'}
                </Typography>
              </Box>

              {/* Contact Information */}
              <Stack
                sx={{
                  justifyContent: 'space-between',
                  p: { xs: 2, md: 3 },
                  display: 'flex'
                }}
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
              >
                <Box sx={{ flex: 1 }}>
                  <Typography variant='subtitle' fontWeight={700}>
                    Contact Information
                  </Typography>
                  <Box display='flex' alignItems='center' gap={1}>
                    <EmailIcon fontSize='small' color='primary' />
                    <Typography>{savedData.email || 'contact@powergridev.com'}</Typography>
                  </Box>
                  <Box display='flex' alignItems='center' gap={1}>
                    <PhoneIcon fontSize='small' color='primary' />
                    <Typography>{savedData.contact || '+1 (555) 123-4567'}</Typography>
                  </Box>
                  <Box display='flex' alignItems='center' gap={1}>
                    <LanguageIcon fontSize='small' color='primary' />
                    <Typography>{savedData.website || 'www.powergridev.com'}</Typography>
                  </Box>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant='subtitle' fontWeight={700}>
                    Business Address
                  </Typography>
                  <Box
                    display='flex'
                    alignItems='center'
                    gap={1}
                    maxWidth='350px'
                  >
                    <LocationOnIcon fontSize='small' color='primary' />
                    <Typography>
                      {savedData.address || '123, Electric Avenue, Tech Park San Fransisco, CA 94105 United States'}
                    </Typography>
                  </Box>
                </Box>
              </Stack>
              <Box sx={{ borderBottom: '1px solid #e2e8f0' }} />
              <Box
                display='flex'
                justifyContent='space-between'
                mb={2}
                marginTop={2}
              >
                <Box>
                  <Typography variant='subtitle1' fontWeight={700}>
                    Tax ID
                  </Typography>
                  <Typography color='text.primary'>{savedData.taxId}</Typography>
                </Box>
                <Box>
                  <Typography variant='subtitle1' fontWeight={700}>
                    Founded
                  </Typography>
                  <Typography color='text.primary'>{savedData.founded}</Typography>
                </Box>
                <Box>
                  <Typography variant='subtitle1' fontWeight={700}>
                    Company Size
                  </Typography>
                  <Typography color='text.primary'>{savedData.size}</Typography>
                </Box>
              </Box>
            </Box>
          </Card>
        </Box>
      </Box>
    </>
  )
}
export default CompanyManagement
