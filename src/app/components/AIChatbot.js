'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  IconButton,
  Paper,
  Typography,
  TextField,
  Chip,
  CircularProgress,
  Fade,
} from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';

const QUICK_PROMPTS = [
  'What is SIP?',
  'Explain NAV',
  'SIP vs Lump Sum',
  'What is ELSS?',
];

export default function AIChatbot() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hi! I am FundExplorer AI. Ask me about mutual funds, SIP, NAV, Expense Ratio, or where to find tools in the app.',
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = async (text) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || loading) return;

    const userMsg = { role: 'user', content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (text === undefined) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.slice(-6),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            data.reply || 'Sorry, I could not generate a response right now.',
          actions: data.actions || [],
        },
      ]);
      if (data.navigateTo) {
        router.push(data.navigateTo);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Network error. Please try again in a moment.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 24,
        left: 24,
        zIndex: 1300,
      }}
    >
      <Fade in={open} unmountOnExit>
        <Paper
          elevation={12}
          sx={{
            width: { xs: 'calc(100vw - 48px)', sm: 360 },
            height: 480,
            mb: 1.5,
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 3,
            overflow: 'hidden',
            bgcolor: '#0f172a',
            border: '1px solid rgba(76, 175, 80, 0.35)',
            color: '#fff',
          }}
        >
          {/* Header */}
          <Box
            sx={{
              px: 2,
              py: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background:
                'linear-gradient(135deg, rgba(76,175,80,0.22), rgba(15,23,42,0.95))',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SmartToyIcon sx={{ color: '#4caf50' }} />
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                  FundExplorer AI
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                  Mutual Fund Assistant
                </Typography>
              </Box>
            </Box>
            <IconButton
              size="small"
              onClick={() => setOpen(false)}
              sx={{ color: 'rgba(255,255,255,0.7)' }}
              aria-label="Close AI Chatbot"
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Messages */}
          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 1.25,
            }}
          >
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <Box
                  key={idx}
                  sx={{
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    px: 1.5,
                    py: 1,
                    borderRadius: 2,
                    bgcolor: isUser
                      ? '#4caf50'
                      : 'rgba(255, 255, 255, 0.07)',
                    color: isUser ? '#081209' : '#e2e8f0',
                    fontSize: '0.875rem',
                    lineHeight: 1.45,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {msg.content.replace(/\*\*/g, '').replace(/`/g, '')}
                  {Array.isArray(msg.actions) && msg.actions.length > 0 && (
                    <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                      {msg.actions.map((act, i) => (
                        <Chip
                          key={i}
                          label={act.label}
                          size="small"
                          onClick={() => router.push(act.href)}
                          sx={{
                            justifyContent: 'flex-start',
                            bgcolor: 'rgba(76, 175, 80, 0.18)',
                            color: '#81c784',
                            border: '1px solid rgba(76, 175, 80, 0.4)',
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'rgba(76, 175, 80, 0.3)' },
                          }}
                        />
                      ))}
                    </Box>
                  )}
                </Box>
              );
            })}
            {loading && (
              <Box sx={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 1, px: 1 }}>
                <CircularProgress size={16} sx={{ color: '#4caf50' }} />
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                  Thinking...
                </Typography>
              </Box>
            )}
            <div ref={messagesEndRef} />
          </Box>

          {/* Quick Prompts */}
          <Box
            sx={{
              px: 1.5,
              pb: 1,
              display: 'flex',
              gap: 0.75,
              flexWrap: 'wrap',
            }}
          >
            {QUICK_PROMPTS.map((prompt) => (
              <Chip
                key={prompt}
                label={prompt}
                size="small"
                onClick={() => sendMessage(prompt)}
                sx={{
                  bgcolor: 'rgba(76, 175, 80, 0.14)',
                  color: '#81c784',
                  border: '1px solid rgba(76, 175, 80, 0.3)',
                  fontSize: '0.72rem',
                  '&:hover': { bgcolor: 'rgba(76, 175, 80, 0.25)' },
                }}
              />
            ))}
          </Box>

          {/* Input */}
          <Box
            sx={{
              p: 1.25,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              borderTop: '1px solid rgba(255,255,255,0.08)',
              bgcolor: 'rgba(255,255,255,0.02)',
            }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="Ask about mutual funds..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: '#fff',
                  bgcolor: 'rgba(255,255,255,0.05)',
                  borderRadius: 2,
                  fontSize: '0.875rem',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
                  '&:hover fieldset': { borderColor: 'rgba(76,175,80,0.5)' },
                  '&.Mui-focused fieldset': { borderColor: '#4caf50' },
                },
              }}
            />
            <IconButton
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              sx={{
                bgcolor: '#4caf50',
                color: '#081209',
                '&:hover': { bgcolor: '#66bb6a' },
                '&.Mui-disabled': {
                  bgcolor: 'rgba(255,255,255,0.08)',
                  color: 'rgba(255,255,255,0.3)',
                },
              }}
              aria-label="Send message"
            >
              <SendIcon fontSize="small" />
            </IconButton>
          </Box>
        </Paper>
      </Fade>

      {/* Floating Toggle Button */}
      <IconButton
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle AI Chatbot"
        sx={{
          width: 56,
          height: 56,
          bgcolor: '#4caf50',
          color: '#081209',
          boxShadow: '0 8px 24px rgba(76, 175, 80, 0.4)',
          '&:hover': {
            bgcolor: '#66bb6a',
            transform: 'scale(1.05)',
          },
          transition: 'transform 0.2s ease, background-color 0.2s ease',
        }}
      >
        {open ? <CloseIcon /> : <SmartToyIcon />}
      </IconButton>
    </Box>
  );
}
