'use client';

import { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Chip,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PsychologyIcon from '@mui/icons-material/Psychology';
import NewspaperIcon from '@mui/icons-material/Newspaper';
import AssessmentIcon from '@mui/icons-material/Assessment';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function AIInsightsPage() {
  const [risk, setRisk] = useState('Moderate');
  const [horizon, setHorizon] = useState(5);
  const [mlData, setMlData] = useState(null);
  const [news, setNews] = useState([]);
  const [selectedCodes, setSelectedCodes] = useState([]);
  const [report, setReport] = useState('');
  const [loadingML, setLoadingML] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingML(true);
    fetch(`/api/ml/analyze?risk=${risk}&horizon=${horizon}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data.error) setError(data.error);
        else setMlData(data);
      })
      .catch(() => active && setError('Failed to load ML insights'))
      .finally(() => active && setLoadingML(false));
    return () => {
      active = false;
    };
  }, [risk, horizon]);

  useEffect(() => {
    fetch('/api/news/sentiment')
      .then((r) => r.json())
      .then((data) => setNews(data.news || []))
      .catch(() => {});
  }, []);

  const toggleFund = (code) => {
    setSelectedCodes((prev) =>
      prev.includes(code)
        ? prev.filter((c) => c !== code)
        : prev.length < 4
        ? [...prev, code]
        : prev
    );
  };

  const generateReport = async () => {
    if (!mlData?.funds || selectedCodes.length === 0) return;
    setLoadingReport(true);
    setReport('');
    try {
      const chosen = mlData.funds.filter((f) => selectedCodes.includes(f.schemeCode));
      const res = await fetch('/api/ai/analyze-fund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: chosen.length > 1 ? 'compare' : 'analyze',
          funds: chosen,
        }),
      });
      const data = await res.json();
      setReport(data.report || 'No report generated.');
    } catch {
      setReport('Error generating AI report.');
    } finally {
      setLoadingReport(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#070b14', color: '#fff', pt: 12 }}>
      <Header />
      <Container maxWidth="xl" sx={{ py: 5 }}>
        <Box sx={{ mb: 5 }}>
          <Chip
            icon={<AutoAwesomeIcon sx={{ color: '#4caf50 !important' }} />}
            label="AI + ML Research Platform"
            sx={{
              mb: 1.5,
              bgcolor: 'rgba(76,175,80,0.14)',
              color: '#81c784',
              border: '1px solid rgba(76,175,80,0.3)',
            }}
          />
          <Typography variant="h3" sx={{ fontWeight: 900, mb: 1 }}>
            AI Mutual Fund <span style={{ color: '#4caf50' }}>Intelligence</span>
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.65)' }}>
            Random Forest risk classification, K-Means clustering, NLP news sentiment, and AI research reports.
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* ML Evaluation Metrics */}
        {mlData?.evaluation && (
          <Paper
            sx={{
              p: 3,
              mb: 4,
              bgcolor: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 3,
              color: '#fff',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <PsychologyIcon sx={{ color: '#4caf50' }} />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                ML Model Evaluation ({mlData.evaluation.splitMethod})
              </Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={6} sm={3}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                  Random Forest Accuracy
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#4caf50' }}>
                  {(mlData.evaluation.randomForest.accuracy * 100).toFixed(1)}%
                </Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                  RF F1 (Weighted)
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  {mlData.evaluation.randomForest.f1Weighted}
                </Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                  K-Means Silhouette Score
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#81c784' }}>
                  {mlData.evaluation.kMeans.silhouetteScore}
                </Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                  Train / Test Samples
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  {mlData.evaluation.trainSamples} / {mlData.evaluation.testSamples}
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        )}

        {/* AI Recommendations */}
        <Paper
          sx={{
            p: 3,
            mb: 4,
            bgcolor: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 3,
            color: '#fff',
          }}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 2, mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              AI Recommendations & K-Means Clusters
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Risk Tolerance</InputLabel>
                <Select
                  value={risk}
                  label="Risk Tolerance"
                  onChange={(e) => setRisk(e.target.value)}
                  sx={{ color: '#fff', '.MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' } }}
                >
                  <MenuItem value="Low">Low</MenuItem>
                  <MenuItem value="Moderate">Moderate</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Horizon (Years)</InputLabel>
                <Select
                  value={horizon}
                  label="Horizon (Years)"
                  onChange={(e) => setHorizon(Number(e.target.value))}
                  sx={{ color: '#fff', '.MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' } }}
                >
                  <MenuItem value={1}>1-2 Years</MenuItem>
                  <MenuItem value={5}>3-5 Years</MenuItem>
                  <MenuItem value={10}>5+ Years</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>

          {loadingML ? (
            <CircularProgress sx={{ color: '#4caf50' }} />
          ) : (
            <Grid container spacing={2}>
              {(mlData?.recommendations || []).map((fund) => {
                const selected = selectedCodes.includes(fund.schemeCode);
                return (
                  <Grid item xs={12} md={6} key={fund.schemeCode}>
                    <Paper
                      onClick={() => toggleFund(fund.schemeCode)}
                      sx={{
                        p: 2.5,
                        cursor: 'pointer',
                        bgcolor: selected ? 'rgba(76,175,80,0.12)' : 'rgba(255,255,255,0.02)',
                        border: selected
                          ? '1px solid #4caf50'
                          : '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 2,
                        color: '#fff',
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          {fund.schemeName}
                        </Typography>
                        <Chip
                          label={`Cluster ${fund.cluster}`}
                          size="small"
                          sx={{ bgcolor: 'rgba(255,255,255,0.08)', color: '#cbd5e1' }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip label={fund.category} size="small" sx={{ bgcolor: 'rgba(76,175,80,0.15)', color: '#81c784' }} />
                        <Chip label={`Risk: ${fund.predicted_risk}`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.08)', color: '#fff' }} />
                        <Chip label={`1Y: ${fund.return_1y}%`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.08)', color: '#4caf50' }} />
                        <Chip label={`Vol: ${fund.volatility}%`} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.08)', color: '#fff' }} />
                      </Box>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          )}

          <Box sx={{ mt: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<AssessmentIcon />}
              disabled={selectedCodes.length === 0 || loadingReport}
              onClick={generateReport}
              sx={{ bgcolor: '#4caf50', color: '#081209', fontWeight: 700, '&:hover': { bgcolor: '#66bb6a' } }}
            >
              {loadingReport
                ? 'Generating...'
                : selectedCodes.length > 1
                ? `Compare ${selectedCodes.length} Selected Funds`
                : 'Generate AI Research Report'}
            </Button>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              Click 1-4 fund cards above to analyze or compare.
            </Typography>
          </Box>

          {report && (
            <Paper
              sx={{
                mt: 3,
                p: 2.5,
                bgcolor: 'rgba(15,23,42,0.8)',
                border: '1px solid rgba(76,175,80,0.3)',
                borderRadius: 2,
                color: '#e2e8f0',
                whiteSpace: 'pre-wrap',
              }}
            >
              {report}
            </Paper>
          )}
        </Paper>

        {/* NLP News Sentiment */}
        <Paper
          sx={{
            p: 3,
            bgcolor: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 3,
            color: '#fff',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <NewspaperIcon sx={{ color: '#4caf50' }} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              NLP Financial News Sentiment
            </Typography>
          </Box>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mb: 2 }} />
          <Grid container spacing={2}>
            {news.map((item, idx) => (
              <Grid item xs={12} md={6} key={idx}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 2,
                  }}
                >
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                      {item.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                      {item.source}
                    </Typography>
                  </Box>
                  <Chip
                    label={item.sentiment}
                    size="small"
                    color={
                      item.sentiment === 'Positive'
                        ? 'success'
                        : item.sentiment === 'Negative'
                        ? 'error'
                        : 'default'
                    }
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Container>
      <Footer />
    </Box>
  );
}
