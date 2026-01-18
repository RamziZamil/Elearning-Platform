import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Grid,
  Alert,
} from '@mui/material';
import { Save } from '@mui/icons-material';
import api from '../../utils/axios';

interface PromptTemplate {
  _id?: string;
  subject: string;
  contentType: string;
  template: string;
}

const PromptTemplates = () => {
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/prompts');
      setTemplates(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch templates');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (template: PromptTemplate) => {
    try {
      setError('');
      setSuccess('');
      await api.post('/admin/prompts', template);
      setSuccess('Template saved successfully');
      fetchTemplates();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save template');
    }
  };

  const updateTemplate = (index: number, field: keyof PromptTemplate, value: string) => {
    const updated = [...templates];
    updated[index] = { ...updated[index], [field]: value };
    setTemplates(updated);
  };

  const addTemplate = () => {
    setTemplates([
      ...templates,
      { subject: '', contentType: 'flashcard', template: '' },
    ]);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Prompt Templates</Typography>
        <Button variant="contained" onClick={addTemplate}>
          Add Template
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {templates.map((template, index) => (
          <Grid item xs={12} key={index}>
            <Paper sx={{ p: 3 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Subject"
                    value={template.subject}
                    onChange={(e) => updateTemplate(index, 'subject', e.target.value)}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    select
                    label="Content Type"
                    value={template.contentType}
                    onChange={(e) => updateTemplate(index, 'contentType', e.target.value)}
                    SelectProps={{ native: true }}
                    required
                  >
                    <option value="flashcard">Flashcard</option>
                    <option value="quiz">Quiz</option>
                    <option value="assignment">Assignment</option>
                    <option value="feedback">Feedback</option>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Button
                    variant="contained"
                    startIcon={<Save />}
                    onClick={() => handleSave(template)}
                    fullWidth
                  >
                    Save
                  </Button>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={6}
                    label="Template"
                    value={template.template}
                    onChange={(e) => updateTemplate(index, 'template', e.target.value)}
                    required
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default PromptTemplates;
