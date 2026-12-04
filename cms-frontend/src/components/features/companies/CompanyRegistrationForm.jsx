import React, { useState, useEffect } from 'react'
import {
  Box,
  TextField,
  DialogContent,
  Button,
  DialogActions,
  Typography
} from '@mui/material'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { Label } from 'recharts'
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

const CompanyRegistrationForm = ({ savedData, onSave, handleClose }) => {
  const [formData, setFormData] = useState(savedData)
  const [errors, setErrors] = useState({})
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
  const [logo, setLogo] = useState(null)
  const [logoFileName, setLogoFileName] = React.useState('No file chosen')
  const handleLogoUpload = e => {
    const file = e.target.files[0]
    if (file) {
      setLogoFileName(file.name)
    } else {
      setLogoFileName('No file chosen')
    }
  }
  const handleInputChange = field => e => {
    const value = e.target.value
    setFormData(prev => ({ ...prev, [field]: value }))
    validate(field, value)
  }
  const handleSave = () => {
    if (validate()) {
      setFormData(formData)
      handleClose()
      const dataToSave = { ...formData, logo }
      onSave(dataToSave)
      toast.success('Updated Successfully!')
    } else {
      toast.error('Validation Error')
    }
  }
  return (
    <>
      <DialogContent>
        <Box
          display='grid'
          gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }}
          columnGap={2}
          rowGap={2}
        >
          <TextField
            label='Company Name'
            value={formData.username}
            onChange={handleInputChange('username')}
            fullWidth
            size='small'
            error={!!errors.username}
            helperText={errors.username}
          />
          <TextField
            label='Email'
            value={formData.email}
            onChange={handleInputChange('email')}
            fullWidth
            size='small'
            error={!!errors.email}
            helperText={errors.email}
          />
          <TextField
            label='Password'
            value={formData.password}
            onChange={handleInputChange('password')}
            fullWidth
            size='small'
            error={!!errors.password}
            helperText={errors.password}
          />
          <TextField
            label='Contact'
            value={formData.contact}
            onChange={handleInputChange('contact')}
            fullWidth
            size='small'
            error={!!errors.contact}
            helperText={errors.contact}
          />
        </Box>
        <TextField
          label='Address'
          value={formData.address}
          onChange={handleInputChange('address')}
          fullWidth
          size='small'
          error={!!errors.address}
          helperText={errors.address}
          sx={{ mt: 2 }}
        />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
          <Typography variant='body1' sx={{ fontWeight: 400 }}>
            Company Logo:
          </Typography>

          <Button
            variant='contained'
            component='label'
            sx={{
              backgroundColor: '#2563eb',
              '&:hover': { backgroundColor: '#1e40af' }
            }}
          >
            Browse File for logp
            <input
              type='file'
              hidden
              accept='image/*'
              onChange={handleLogoUpload}
            />
          </Button>
          <Typography variant='body2' sx={{ color: '#64748b' }}>
            {logoFileName}
          </Typography>
        </Box>

        <TextField
          label='About'
          value={formData.about}
          onChange={handleInputChange('about')}
          fullWidth
          size='small'
          multiline
          minRows={3}
          error={!!errors.about}
          helperText={errors.about}
          sx={{ mt: 2 }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, justifyContent: 'center' }}>
        <Button
          variant='contained'
          autoFocus
          onClick={handleSave}
          sx={{
            borderRadius: 2,
            backgroundColor: '#2563eb',
            px: 3,
            '&:hover': { backgroundColor: '#1d4ed8' }
          }}
        >
          Save
        </Button>
        <Button autoFocus onClick={handleClose}>
          Cancel
        </Button>
      </DialogActions>
    </>
  )
}

export default CompanyRegistrationForm
