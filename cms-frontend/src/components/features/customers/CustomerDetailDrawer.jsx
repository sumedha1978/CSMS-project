import { useState } from 'react';
import {
    Box, Typography, Chip, Avatar, IconButton, Divider, Drawer, CircularProgress,
} from '@mui/material';
import toast from 'react-hot-toast';
import MeterValuesDialog from '../transactions/MeterValuesDialog';
import transactionService from '../../../services/transactions/transactionService';
import CloseIcon from '@mui/icons-material/Close';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationIcon from '@mui/icons-material/LocationOn';
import CalendarIcon from '@mui/icons-material/CalendarToday';
import InvoiceIcon from '@mui/icons-material/Receipt';
import EnergyIcon from '@mui/icons-material/BoltOutlined';
import MoneyIcon from '@mui/icons-material/AttachMoney';
import { getInitials, formatDate, formatCurrency } from './customerUtils'

/**
 * Right-side detail drawer for a selected customer.
 *
 * @param {object}       props
 * @param {boolean}      props.open
 * @param {object|null}  props.customer      - selected customer
 * @param {object|null}  props.billingData   - { totalAmount, totalEnergyKwh, invoices[] }
 * @param {boolean}      props.billingLoading
 * @param {Function}     props.onClose
 */
export default function CustomerDetailDrawer ({
  open,
  customer,
  billingData,
  billingLoading,
  onClose
}) {
  return (
    <Drawer
      anchor='right'
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 420 }, p: 0 } }}
    >
      {customer && (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          {/* Gradient header */}
          <Box
            sx={{
              p: 3,
              background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
              color: '#fff'
            }}
          >
            <Box
              display='flex'
              justifyContent='space-between'
              alignItems='flex-start'
            >
              <Box display='flex' alignItems='center' gap={2}>
                <Avatar
                  sx={{
                    width: 56,
                    height: 56,
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    color: '#fff'
                  }}
                >
                  {getInitials(customer.firstName, customer.lastName)}
                </Avatar>
                <Box>
                  <Typography variant='h6' fontWeight={700}>
                    {customer.firstName} {customer.lastName}
                  </Typography>
                  <Chip
                    label={customer.status}
                    size='small'
                    sx={{
                      mt: 0.5,
                      fontWeight: 700,
                      fontSize: '0.68rem',
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      color: '#fff'
                    }}
                  />
                </Box>
              </Box>
              <IconButton aria-label="action"  onClick={onClose} sx={{ color: '#fff' }}>
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>

          {/* Scrollable body */}
          <Box sx={{ bgcolor: '#F8Fafc' }}>
            <Box
              sx={{
                flex: 1,
                overflowY: 'auto',
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                gap: 2
              }}
            >
              {/* Contact info */}
              <Typography
                variant='subtitle2'
                color='#475569'
                fontWeight={700}
                textTransform='uppercase'
                fontSize='0.7rem'
              >
                Contact Information
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[
                  {
                    icon: <EmailIcon sx={{ fontSize: 18, color: '#475569' }} />,
                    value: customer.email
                  },
                  {
                    icon: <PhoneIcon sx={{ fontSize: 18, color: '#475569' }} />,
                    value: customer.phoneNumber
                  },
                  {
                    icon: (
                      <LocationIcon sx={{ fontSize: 18, color: '#475569' }} />
                    ),
                    value:
                      [
                        customer.address,
                        customer.city,
                        customer.state,
                        customer.postalCode,
                        customer.country
                      ]
                        .filter(Boolean)
                        .join(', ') || '—'
                  },
                  {
                    icon: (
                      <CalendarIcon sx={{ fontSize: 18, color: '#475569' }} />
                    ),
                    value: `Registered: ${formatDate(
                      customer.registrationDate
                    )}`
                  }
                ].map((row, i) => (
                  <Box key={i} display='flex' alignItems='center' gap={1.5}>
                    {row.icon}
                    <Typography variant='body2' color='#475569'>
                      {row.value || '—'}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Divider sx={{ my: 1, borderColor: 'rgba(0,0,0,0.12)' }} />

              {/* Billing summary */}
              <Typography
                variant='subtitle2'
                color='#475569'
                fontWeight={700}
                textTransform='uppercase'
                fontSize='0.7rem'
              >
                Billing Summary
              </Typography>

              {billingLoading ? (
                <Box display='flex' justifyContent='center' py={3}>
                  <CircularProgress size={28} />
                </Box>
              ) : billingData ? (
                <>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 1.5
                    }}
                  >
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        backgroundColor: '#f0fdf4',
                        border: '1px solid #bbf7d0'
                      }}
                    >
                      <Box
                        display='flex'
                        alignItems='center'
                        gap={0.75}
                        mb={0.5}
                      >
                        <MoneyIcon sx={{ fontSize: 16, color: '#16a34a' }} />
                        <Typography
                          variant='caption'
                          color='#64748b'
                          fontWeight={600}
                        >
                          Total Spent
                        </Typography>
                      </Box>
                      <Typography
                        fontWeight={800}
                        color='#16a34a'
                        fontSize='1.25rem'
                      >
                        {formatCurrency(billingData.totalAmount)}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        backgroundColor: '#eff6ff',
                        border: '1px solid #bfdbfe'
                      }}
                    >
                      <Box
                        display='flex'
                        alignItems='center'
                        gap={0.75}
                        mb={0.5}
                      >
                        <EnergyIcon sx={{ fontSize: 16, color: '#2563eb' }} />
                        <Typography
                          variant='caption'
                          color='#64748b'
                          fontWeight={600}
                        >
                          Energy Used
                        </Typography>
                      </Box>
                      <Typography
                        fontWeight={800}
                        color='#2563eb'
                        fontSize='1.25rem'
                      >
                        {billingData.totalEnergyKwh?.toFixed(2) || 0} kWh
                      </Typography>
                    </Box>
                  </Box>

                  {billingData.invoices?.length > 0 && (
                    <>
                      <Typography
                        variant='subtitle2'
                        color='#475569'
                        fontWeight={700}
                        textTransform='uppercase'
                        fontSize='0.7rem'
                        mt={1}
                      >
                        Recent Invoices ({billingData.invoices.length})
                      </Typography>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 1
                        }}
                      >
                        {billingData.invoices.slice(0, 10).map(inv => (
                          <Box
                            key={inv.invoiceId || inv.transactionId}
                            sx={{
                              p: 1.5,
                              borderRadius: 2,
                              backgroundColor: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center'
                            }}
                          >
                            <Box>
                              <Typography
                                variant='body2'
                                fontWeight={600}
                                color='#0f172a'
                              >
                                Txn #{inv.transactionId}
                              </Typography>
                              <Typography variant='caption' color='#64748b'>
                                {formatDate(inv.billedAt)} ·{' '}
                                {inv.energyKwh?.toFixed(2)} kWh
                              </Typography>
                            </Box>
                            <Typography
                              variant='body2'
                              fontWeight={700}
                              color='#16a34a'
                            >
                              {formatCurrency(inv.totalAmount)}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </>
                  )}

                  {billingData.invoices?.length === 0 && (
                    <Box sx={{ textAlign: 'center', py: 3 }}>
                      <InvoiceIcon
                        sx={{ fontSize: 36, color: '#cbd5e1', mb: 1 }}
                      />
                      <Typography variant='body2' color='#64748b'>
                        No billing history
                      </Typography>
                    </Box>
                  )}
                </>
              ) : null}
            </Box>
          </Box>
        </Box>
      )}
    </Drawer>
  )
}
