import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  IconButton,
  TextField,
  Typography,
  Avatar,
  Chip,
  Button,
  Menu,
  MenuItem,
  CircularProgress,
  Tooltip,
  Fade,
  Zoom,
  Badge,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from '@mui/material';
import {
  SmartToy as BotIcon,
  Close as CloseIcon,
  Send as SendIcon,
  DeleteSweep as ClearIcon,
  Download as DownloadIcon,
  Language as LanguageIcon,
  AutoAwesome as SparklesIcon,
  ElectricBolt as BoltIcon,
  Assessment as ReportIcon,
  HelpOutline as HelpIcon,
  CheckCircle as OnlineIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { sendChatbotQuery } from '../../services/chatbotService';

export default function ChatBot() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentLang, setCurrentLang] = useState(i18n.language || 'en');
  const [langAnchorEl, setLangAnchorEl] = useState(null);
  const langMenuOpen = Boolean(langAnchorEl);
  const [isListening, setIsListening] = useState(false);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  const getSpeechLangCode = (lang) => {
    switch (lang) {
      case 'hi': return 'hi-IN';
      case 'es': return 'es-ES';
      case 'fr': return 'fr-FR';
      case 'mr': return 'mr-IN';
      default: return 'en-US';
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice typing is not supported in this browser. Please use Google Chrome, MS Edge, or Brave.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = getSpeechLangCode(currentLang);

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      setIsListening(false);
    }
  };

  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: t('chatbot.welcome'),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (open) {
      scrollToBottom();
    }
  }, [messages, open, loading]);

  const handleLangMenuClick = (event) => {
    setLangAnchorEl(event.currentTarget);
  };

  const handleLangSelect = (langCode) => {
    setCurrentLang(langCode);
    i18n.changeLanguage(langCode);
    setLangAnchorEl(null);
  };

  const handleLangMenuClose = () => {
    setLangAnchorEl(null);
  };

  const handleSend = async (customMessage = null) => {
    const messageText = customMessage || input;
    if (!messageText || !messageText.trim() || loading) return;

    const userTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender: 'user', text: messageText, timestamp: userTime };

    setMessages((prev) => [...prev, userMsg]);
    if (!customMessage) setInput('');
    setLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({
        sender: m.sender === 'user' ? 'user' : 'model',
        text: m.text,
      }));

      const res = await sendChatbotQuery({
        message: messageText,
        history,
        language: currentLang,
      });

      const botTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: res.reply || 'No response received.',
          timestamp: botTime,
          isReport: res.isReport,
          csvContent: res.csvContent,
        },
      ]);
    } catch (err) {
      console.error('Chatbot request error:', err);
      const serverReply = err.response?.data?.reply;
      const errorMsg = serverReply || (err.code === 'ECONNABORTED' ? '⏱️ AI request timed out. Please try again.' : '⚠️ Unable to connect to AI assistant backend service.');
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: errorMsg,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleDownloadCsv = (csvText, index) => {
    if (!csvText) return;
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `CMS_Report_${index}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClearChat = () => {
    setMessages([
      {
        sender: 'bot',
        text: t('chatbot.welcome'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const renderMessageContent = (msg, index) => {
    let cleanText = msg.text;
    if (msg.csvContent && cleanText.includes('```csv')) {
      cleanText = cleanText.replace(/```csv[\s\S]*?```/g, '').trim();
    }

    const isUser = msg.sender === 'user';

    return (
      <Box>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            table: ({ children }) => (
              <Box sx={{ overflowX: 'auto', my: 1.5, maxWidth: '100%' }}>
                <Paper
                  elevation={0}
                  sx={{
                    borderRadius: 2.5,
                    overflow: 'hidden',
                    border: '1px solid #cbd5e1',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                  }}
                >
                  <Table size="small" sx={{ minWidth: 320 }}>{children}</Table>
                </Paper>
              </Box>
            ),
            thead: ({ children }) => (
              <TableHead sx={{ bgcolor: '#1e293b' }}>
                {children}
              </TableHead>
            ),
            tbody: ({ children }) => <TableBody>{children}</TableBody>,
            tr: ({ children }) => (
              <TableRow
                sx={{
                  '&:nth-of-type(even)': { bgcolor: '#f8fafc' },
                  '&:hover': { bgcolor: '#f1f5f9' },
                  transition: 'background-color 0.15s ease',
                }}
              >
                {children}
              </TableRow>
            ),
            th: ({ children }) => (
              <TableCell
                sx={{
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  py: 1.2,
                  px: 1.5,
                  borderBottom: '2px solid #334155',
                  whiteSpace: 'nowrap',
                  letterSpacing: '0.02em',
                }}
              >
                {children}
              </TableCell>
            ),
            td: ({ children }) => (
              <TableCell
                sx={{
                  color: '#0f172a',
                  fontWeight: 500,
                  fontSize: '0.78rem',
                  py: 1,
                  px: 1.5,
                  borderBottom: '1px solid #e2e8f0',
                  lineHeight: 1.4,
                }}
              >
                {children}
              </TableCell>
            ),
            p: ({ children }) => (
              <Typography
                variant="body2"
                component="div"
                sx={{
                  mb: 1,
                  '&:last-child': { mb: 0 },
                  lineHeight: 1.6,
                  wordBreak: 'break-word',
                  color: isUser ? '#ffffff' : '#0f172a',
                  fontSize: '0.875rem',
                }}
              >
                {children}
              </Typography>
            ),
            h1: ({ children }) => (
              <Typography variant="subtitle1" fontWeight={700} sx={{ my: 1, color: isUser ? '#fff' : '#0f172a' }}>
                {children}
              </Typography>
            ),
            h2: ({ children }) => (
              <Typography variant="subtitle1" fontWeight={700} sx={{ my: 1, color: isUser ? '#fff' : '#0f172a' }}>
                {children}
              </Typography>
            ),
            h3: ({ children }) => (
              <Typography variant="subtitle2" fontWeight={700} sx={{ my: 0.8, color: isUser ? '#fff' : '#1e293b' }}>
                {children}
              </Typography>
            ),
            strong: ({ children }) => (
              <Box component="strong" sx={{ fontWeight: 700, color: isUser ? '#ffffff' : '#0f172a' }}>
                {children}
              </Box>
            ),
            ul: ({ children }) => (
              <Box component="ul" sx={{ pl: 2, my: 0.8 }}>
                {children}
              </Box>
            ),
            li: ({ children }) => (
              <Box component="li" sx={{ mb: 0.4, color: isUser ? '#fff' : '#1e293b', fontSize: '0.85rem' }}>
                {children}
              </Box>
            ),
            code: ({ children }) => (
              <Box
                component="code"
                sx={{
                  bgcolor: isUser ? 'rgba(255,255,255,0.2)' : '#0f172a',
                  color: isUser ? '#ffffff' : '#34d399',
                  px: 1,
                  py: 0.4,
                  borderRadius: 1.5,
                  fontFamily: 'Consolas, Monaco, monospace',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                {children}
              </Box>
            ),
          }}
        >
          {cleanText}
        </ReactMarkdown>

        {msg.csvContent && (
          <Button
            size="small"
            variant="contained"
            startIcon={<DownloadIcon />}
            onClick={() => handleDownloadCsv(msg.csvContent, index)}
            sx={{
              mt: 1.5,
              textTransform: 'none',
              borderRadius: 2.5,
              fontWeight: 700,
              fontSize: '0.78rem',
              py: 0.8,
              px: 2,
              background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
              color: '#ffffff',
              boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
              '&:hover': {
                background: 'linear-gradient(135deg, #047857 0%, #059669 100%)',
                transform: 'translateY(-1px)',
              },
              transition: 'all 0.2s ease',
            }}
          >
            {t('chatbot.downloadReport')}
          </Button>
        )}
      </Box>
    );
  };

  return (
    <>
      {/* Floating Toggle Button */}
      {!open && (
        <Zoom in={!open}>
          <Tooltip title={t('chatbot.title')} placement="left">
            <IconButton
              onClick={() => setOpen(true)}
              sx={{
                position: 'fixed',
                bottom: 28,
                right: 28,
                zIndex: 1300,
                width: 64,
                height: 64,
                background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #2563eb 100%)',
                color: '#ffffff',
                boxShadow: '0 10px 30px rgba(37, 99, 235, 0.45)',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 50%, #1d4ed8 100%)',
                  transform: 'scale(1.08)',
                  boxShadow: '0 14px 36px rgba(37, 99, 235, 0.6)',
                },
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              <Badge
                overlap="circular"
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                badgeContent={
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      bgcolor: '#10b981',
                      borderRadius: '50%',
                      border: '2px solid #ffffff',
                      boxShadow: '0 0 8px #10b981',
                    }}
                  />
                }
              >
                <BotIcon sx={{ fontSize: 34 }} />
              </Badge>
            </IconButton>
          </Tooltip>
        </Zoom>
      )}

      {/* Enterprise Floating Chat Window */}
      {open && (
        <Fade in={open}>
          <Paper
            elevation={16}
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              zIndex: 1350,
              width: { xs: 'calc(100vw - 32px)', sm: 450 },
              height: 650,
              maxHeight: 'calc(100vh - 48px)',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 4,
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(15, 23, 42, 0.35)',
              border: '1px solid #cbd5e1',
              bgcolor: '#ffffff',
            }}
          >
            {/* Header */}
            <Box
              sx={{
                px: 2.5,
                py: 2,
                background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #1e3a8a 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar
                  sx={{
                    background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
                    width: 44,
                    height: 44,
                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.4)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                  }}
                >
                  <BotIcon sx={{ color: '#ffffff', fontSize: 26 }} />
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2} letterSpacing="0.01em">
                    {t('chatbot.title')}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 0.6, fontSize: '0.72rem', mt: 0.2 }}
                  >
                    <OnlineIcon sx={{ fontSize: 12, color: '#10b981' }} /> Online 
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {/* Custom Body-Portaled Language Selector Button */}
                <Button
                  size="small"
                  onClick={handleLangMenuClick}
                  startIcon={<LanguageIcon sx={{ fontSize: '16px !important', color: '#93c5fd' }} />}
                  sx={{
                    color: '#ffffff',
                    bgcolor: 'rgba(255, 255, 255, 0.15)',
                    borderRadius: 2,
                    border: '1px solid rgba(255, 255, 255, 0.25)',
                    textTransform: 'none',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    px: 1.2,
                    py: 0.4,
                    height: 32,
                    '&:hover': {
                      bgcolor: 'rgba(255, 255, 255, 0.25)',
                      borderColor: '#93c5fd',
                    },
                  }}
                >
                  {currentLang === 'en' && '🇬🇧 EN'}
                  {currentLang === 'hi' && '🇮🇳 HI'}
                  {currentLang === 'es' && '🇪🇸 ES'}
                  {currentLang === 'fr' && '🇫🇷 FR'}
                </Button>

                {/* Body-Portaled Dropdown Menu (Z-Index 99999) */}
                <Menu
                  anchorEl={langAnchorEl}
                  open={langMenuOpen}
                  onClose={handleLangMenuClose}
                  container={() => document.body}
                  sx={{
                    zIndex: 99999,
                    '& .MuiPaper-root': {
                      bgcolor: '#1e293b',
                      color: '#ffffff',
                      boxShadow: '0 12px 32px rgba(0, 0, 0, 0.6)',
                      border: '1px solid #334155',
                      borderRadius: 2.5,
                      mt: 1,
                      minWidth: 170,
                    },
                  }}
                >
                  <MenuItem
                    selected={currentLang === 'en'}
                    onClick={() => handleLangSelect('en')}
                    sx={{
                      fontSize: '0.82rem',
                      fontWeight: 500,
                      py: 1,
                      px: 2,
                      color: '#f8fafc',
                      '&:hover': { bgcolor: '#334155' },
                      '&.Mui-selected': { bgcolor: '#2563eb', color: '#ffffff', fontWeight: 700, '&:hover': { bgcolor: '#1d4ed8' } },
                    }}
                  >
                    🇬🇧 English
                  </MenuItem>
                  <MenuItem
                    selected={currentLang === 'hi'}
                    onClick={() => handleLangSelect('hi')}
                    sx={{
                      fontSize: '0.82rem',
                      fontWeight: 500,
                      py: 1,
                      px: 2,
                      color: '#f8fafc',
                      '&:hover': { bgcolor: '#334155' },
                      '&.Mui-selected': { bgcolor: '#2563eb', color: '#ffffff', fontWeight: 700, '&:hover': { bgcolor: '#1d4ed8' } },
                    }}
                  >
                    🇮🇳 हिंदी (Hindi)
                  </MenuItem>
                  <MenuItem
                    selected={currentLang === 'es'}
                    onClick={() => handleLangSelect('es')}
                    sx={{
                      fontSize: '0.82rem',
                      fontWeight: 500,
                      py: 1,
                      px: 2,
                      color: '#f8fafc',
                      '&:hover': { bgcolor: '#334155' },
                      '&.Mui-selected': { bgcolor: '#2563eb', color: '#ffffff', fontWeight: 700, '&:hover': { bgcolor: '#1d4ed8' } },
                    }}
                  >
                    🇪🇸 Español
                  </MenuItem>
                  <MenuItem
                    selected={currentLang === 'fr'}
                    onClick={() => handleLangSelect('fr')}
                    sx={{
                      fontSize: '0.82rem',
                      fontWeight: 500,
                      py: 1,
                      px: 2,
                      color: '#f8fafc',
                      '&:hover': { bgcolor: '#334155' },
                      '&.Mui-selected': { bgcolor: '#2563eb', color: '#ffffff', fontWeight: 700, '&:hover': { bgcolor: '#1d4ed8' } },
                    }}
                  >
                    🇫🇷 Français
                  </MenuItem>
                </Menu>

                <Tooltip title={t('chatbot.clearChat')}>
                  <IconButton
                    size="small"
                    onClick={handleClearChat}
                    sx={{ color: '#94a3b8', '&:hover': { color: '#ffffff', bgcolor: 'rgba(255,255,255,0.1)' } }}
                  >
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </Tooltip>

                <IconButton
                  size="small"
                  onClick={() => setOpen(false)}
                  sx={{ color: '#94a3b8', '&:hover': { color: '#ffffff', bgcolor: 'rgba(255,255,255,0.1)' } }}
                >
                  <CloseIcon />
                </IconButton>
              </Box>
            </Box>

            {/* Message History Area */}
            <Box
              sx={{
                flexGrow: 1,
                p: 2.5,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                bgcolor: '#f1f5f9',
              }}
            >
              {messages.map((msg, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  }}
                >
                  <Box
                    sx={{
                      maxWidth: '92%',
                      p: 2,
                      borderRadius: 3,
                      borderTopRightRadius: msg.sender === 'user' ? 2 : 16,
                      borderTopLeftRadius: msg.sender === 'user' ? 16 : 2,
                      background:
                        msg.sender === 'user'
                          ? 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)'
                          : '#ffffff',
                      color: msg.sender === 'user' ? '#ffffff' : '#0f172a',
                      boxShadow:
                        msg.sender === 'user'
                          ? '0 4px 14px rgba(37, 99, 235, 0.35)'
                          : '0 3px 12px rgba(15, 23, 42, 0.08)',
                      border: msg.sender === 'user' ? 'none' : '1px solid #cbd5e1',
                    }}
                  >
                    {renderMessageContent(msg, index)}
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{ color: '#64748b', fontSize: '0.68rem', mt: 0.4, px: 0.8, fontWeight: 500 }}
                  >
                    {msg.timestamp}
                  </Typography>
                </Box>
              ))}

              {loading && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, bgcolor: '#ffffff', borderRadius: 3, width: 'fit-content', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #cbd5e1' }}>
                  <CircularProgress size={18} sx={{ color: '#2563eb' }} />
                  <Typography variant="caption" sx={{ color: '#475569', fontWeight: 600 }}>
                    {t('chatbot.thinking')}
                  </Typography>
                </Box>
              )}
              <div ref={messagesEndRef} />
            </Box>

            {/* Quick Suggestions Cards - Disappears once chat starts */}
            {messages.length <= 1 && (
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  bgcolor: '#ffffff',
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: '#64748b',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    fontSize: '0.65rem',
                  }}
                >
                  💡 Suggested Prompts
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                  <Paper
                    elevation={0}
                    onClick={() => handleSend('Show me active chargers statistics')}
                    sx={{
                      p: 1,
                      px: 1.5,
                      borderRadius: 2,
                      bgcolor: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.2,
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        bgcolor: '#eff6ff',
                        borderColor: '#93c5fd',
                        boxShadow: '0 2px 8px rgba(37, 99, 235, 0.12)',
                      },
                    }}
                  >
                    <Box sx={{ bgcolor: '#dbeafe', color: '#2563eb', p: 0.6, borderRadius: 1.5, display: 'flex' }}>
                      <BoltIcon sx={{ fontSize: 16 }} />
                    </Box>
                    <Typography variant="caption" sx={{ color: '#0f172a', fontWeight: 600, fontSize: '0.78rem' }}>
                      {t('chatbot.quick1')}
                    </Typography>
                  </Paper>

                  <Paper
                    elevation={0}
                    onClick={() => handleSend('Generate today charging sessions report with CSV')}
                    sx={{
                      p: 1,
                      px: 1.5,
                      borderRadius: 2,
                      bgcolor: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.2,
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        bgcolor: '#ecfdf5',
                        borderColor: '#6ee7b7',
                        boxShadow: '0 2px 8px rgba(16, 185, 129, 0.12)',
                      },
                    }}
                  >
                    <Box sx={{ bgcolor: '#d1fae5', color: '#059669', p: 0.6, borderRadius: 1.5, display: 'flex' }}>
                      <ReportIcon sx={{ fontSize: 16 }} />
                    </Box>
                    <Typography variant="caption" sx={{ color: '#0f172a', fontWeight: 600, fontSize: '0.78rem' }}>
                      {t('chatbot.quick2')}
                    </Typography>
                  </Paper>

                  <Paper
                    elevation={0}
                    onClick={() => handleSend('How does OCPP charging session work in this CMS?')}
                    sx={{
                      p: 1,
                      px: 1.5,
                      borderRadius: 2,
                      bgcolor: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.2,
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        bgcolor: '#f5f3ff',
                        borderColor: '#c4b5fd',
                        boxShadow: '0 2px 8px rgba(124, 58, 237, 0.12)',
                      },
                    }}
                  >
                    <Box sx={{ bgcolor: '#ede9fe', color: '#7c3aed', p: 0.6, borderRadius: 1.5, display: 'flex' }}>
                      <HelpIcon sx={{ fontSize: 16 }} />
                    </Box>
                    <Typography variant="caption" sx={{ color: '#0f172a', fontWeight: 600, fontSize: '0.78rem' }}>
                      {t('chatbot.quick3')}
                    </Typography>
                  </Paper>
                </Box>
              </Box>
            )}

            {/* Input Bar */}
            <Box
              sx={{
                p: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                bgcolor: '#ffffff',
                borderTop: '1px solid #cbd5e1',
              }}
            >
              <TextField
                fullWidth
                size="small"
                placeholder={isListening ? '🎙️ Listening... speak now' : t('chatbot.inputPlaceholder')}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                disabled={loading}
                variant="outlined"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    bgcolor: isListening ? '#fef2f2' : '#f8fafc',
                    color: '#0f172a',
                    fontSize: '0.875rem',
                    '& fieldset': { borderColor: isListening ? '#fca5a5' : '#cbd5e1' },
                    '&:hover fieldset': { borderColor: isListening ? '#f87171' : '#94a3b8' },
                    '&.Mui-focused fieldset': { borderColor: isListening ? '#ef4444' : '#2563eb', borderWidth: 2 },
                  },
                }}
              />
              <Tooltip title={isListening ? 'Stop Listening' : 'Voice Typing'}>
                <IconButton
                  onClick={toggleListening}
                  disabled={loading}
                  sx={{
                    bgcolor: isListening ? '#ef4444' : '#f1f5f9',
                    color: isListening ? '#ffffff' : '#475569',
                    border: '1px solid',
                    borderColor: isListening ? '#dc2626' : '#cbd5e1',
                    boxShadow: isListening ? '0 0 14px rgba(239, 68, 68, 0.6)' : 'none',
                    '&:hover': {
                      bgcolor: isListening ? '#dc2626' : '#e2e8f0',
                      color: isListening ? '#ffffff' : '#0f172a',
                    },
                    width: 42,
                    height: 42,
                    transition: 'all 0.2s ease',
                  }}
                >
                  {isListening ? <MicOffIcon fontSize="small" /> : <MicIcon fontSize="small" />}
                </IconButton>
              </Tooltip>
              <IconButton
                onClick={() => handleSend()}
                disabled={!input.trim() || loading}
                sx={{
                  background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
                  color: '#ffffff',
                  boxShadow: '0 4px 12px rgba(37, 99, 235, 0.35)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #1d4ed8 0%, #1d4ed8 100%)',
                    transform: 'scale(1.05)',
                  },
                  '&.Mui-disabled': { bgcolor: '#e2e8f0', color: '#94a3b8', boxShadow: 'none' },
                  width: 42,
                  height: 42,
                  transition: 'all 0.2s ease',
                }}
              >
                <SendIcon fontSize="small" />
              </IconButton>
            </Box>
          </Paper>
        </Fade>
      )}
    </>
  );
}
