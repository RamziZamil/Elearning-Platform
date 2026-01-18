import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Chip,
  Grid,
} from '@mui/material';
import { Send, Psychology } from '@mui/icons-material';
import api from '../../utils/axios';

const AIAssistant = () => {
  const [workType, setWorkType] = useState('');
  const [subject, setSubject] = useState('');
  const [studentWork, setStudentWork] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<any>(null);
  const [error, setError] = useState('');
  const [usage, setUsage] = useState<any>(null);

  useEffect(() => {
    fetchUsage();
  }, []);

  const fetchUsage = async () => {
    try {
      const response = await api.get('/student/ai-usage');
      setUsage(response.data.data);
    } catch (err: any) {
      console.error('Failed to fetch usage:', err);
    }
  };

  const handleSubmit = async () => {
    if (!workType || !subject || !studentWork) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await api.post('/student/ai-feedback', {
        workType,
        subject,
        studentWork,
      });
      setFeedback(response.data.data);
      fetchUsage();
    } catch (err: any) {
      if (err.response?.status === 429) {
        setError(err.response.data.message);
      } else {
        setError(err.response?.data?.message || 'Failed to get feedback');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        AI Study Assistant
      </Typography>
      {usage && (
        <Box sx={{ mb: 3 }}>
          <Chip
            label={`${usage.usesRemaining} uses remaining this week`}
            color={usage.usesRemaining > 0 ? 'primary' : 'error'}
          />
        </Box>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Submit Your Work for Feedback
            </Typography>
            <TextField
              fullWidth
              label="Work Type (e.g., History IA, TOK Essay)"
              value={workType}
              onChange={(e) => setWorkType(e.target.value)}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              multiline
              rows={10}
              label="Your Work"
              value={studentWork}
              onChange={(e) => setStudentWork(e.target.value)}
              margin="normal"
              required
            />
            <Button
              variant="contained"
              startIcon={loading ? <CircularProgress size={20} /> : <Send />}
              onClick={handleSubmit}
              disabled={loading || (usage && usage.usesRemaining === 0)}
              sx={{ mt: 2 }}
            >
              Get AI Feedback
            </Button>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          {feedback && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  AI Feedback
                </Typography>
                {feedback.predictedScore !== undefined && (
                  <Chip
                    label={`Predicted Score: ${feedback.predictedScore}`}
                    color="primary"
                    sx={{ mb: 2 }}
                  />
                )}
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {feedback.feedback}
                </Typography>
                {feedback.tips && feedback.tips.length > 0 && (
                  <Box>
                    <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                      Tips for Improvement:
                    </Typography>
                    <ul>
                      {feedback.tips.map((tip: string, idx: number) => (
                        <li key={idx}>
                          <Typography variant="body2">{tip}</Typography>
                        </li>
                      ))}
                    </ul>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default AIAssistant;
