import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import { Add } from '@mui/icons-material';
import api from '../../utils/axios';

interface FlashcardSet {
  _id: string;
  title: string;
  topic: string;
  class: { name: string };
  published: boolean;
}

interface Class {
  _id: string;
  name: string;
  subject: string;
}

const FlashcardManagement = () => {
  const [flashcards, setFlashcards] = useState<FlashcardSet[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    topic: '',
    classId: '',
    numberOfCards: 10,
    subject: '',
  });
  const [generatedCards, setGeneratedCards] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFlashcards();
    fetchClasses();
    fetchSubjects();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await api.get('/teacher/classes');
      setClasses(response.data.data);
    } catch (err: any) {
      console.error('Failed to fetch classes:', err);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await api.get('/admin/subjects');
      setSubjects(response.data.data);
    } catch (err: any) {
      console.error('Failed to fetch subjects:', err);
    }
  };

  const fetchFlashcards = async () => {
    try {
      const response = await api.get('/teacher/flashcards');
      setFlashcards(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch flashcards');
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      setError('');
      const response = await api.post('/teacher/flashcards/generate', {
        classId: formData.classId,
        topic: formData.topic,
        numberOfCards: formData.numberOfCards,
        subject: formData.subject,
      });
      setGeneratedCards(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate flashcards');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    try {
      setError('');
      await api.post('/teacher/flashcards', {
        title: formData.title,
        topic: formData.topic,
        classId: formData.classId,
        cards: generatedCards,
        published: true,
      });
      fetchFlashcards();
      handleClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save flashcards');
    }
  };

  const handleClose = () => {
    setOpen(false);
    setFormData({
      title: '',
      topic: '',
      classId: '',
      numberOfCards: 10,
      subject: '',
    });
    setGeneratedCards([]);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Flashcard Management</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
          Create Flashcard Set
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Topic</TableCell>
              <TableCell>Class</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {flashcards.map((flashcard) => (
              <TableRow key={flashcard._id}>
                <TableCell>{flashcard.title}</TableCell>
                <TableCell>{flashcard.topic}</TableCell>
                <TableCell>{flashcard.class?.name || 'N/A'}</TableCell>
                <TableCell>{flashcard.published ? 'Published' : 'Draft'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>Create Flashcard Set</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Topic"
            value={formData.topic}
            onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
            margin="normal"
            required
          />
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Class</InputLabel>
            <Select
              value={formData.classId}
              onChange={(e) => {
                const selectedClass = classes.find(c => c._id === e.target.value);
                setFormData({ 
                  ...formData, 
                  classId: e.target.value,
                  subject: selectedClass?.subject || formData.subject
                });
              }}
              label="Class"
            >
              {classes.map((classItem) => (
                <MenuItem key={classItem._id} value={classItem._id}>
                  {classItem.name} - {classItem.subject}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Subject</InputLabel>
            <Select
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              label="Subject"
            >
              {subjects.map((subject) => (
                <MenuItem key={subject} value={subject}>
                  {subject}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            fullWidth
            type="number"
            label="Number of Cards"
            value={formData.numberOfCards}
            onChange={(e) => setFormData({ ...formData, numberOfCards: parseInt(e.target.value) })}
            margin="normal"
            required
          />
          <Button
            variant="outlined"
            onClick={handleGenerate}
            disabled={generating}
            sx={{ mt: 2 }}
          >
            {generating ? 'Generating...' : 'Generate with AI'}
          </Button>
          {generatedCards.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6">Generated Cards ({generatedCards.length})</Typography>
              {generatedCards.slice(0, 3).map((card, idx) => (
                <Box key={idx} sx={{ mt: 1, p: 2, border: '1px solid #ccc', borderRadius: 1 }}>
                  <Typography><strong>Q:</strong> {card.question}</Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    <strong>A:</strong> {card.answer}
                  </Typography>
                </Box>
              ))}
              {generatedCards.length > 3 && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  ... and {generatedCards.length - 3} more
                </Typography>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={generatedCards.length === 0}
          >
            Save & Publish
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FlashcardManagement;
