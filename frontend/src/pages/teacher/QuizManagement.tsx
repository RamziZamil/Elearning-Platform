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

interface Quiz {
  _id: string;
  title: string;
  class: { name: string };
  dueDate: string;
  published: boolean;
}

interface Class {
  _id: string;
  name: string;
  subject: string;
}

const QuizManagement = () => {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    classId: '',
    topic: '',
    numberOfQuestions: 10,
    subject: '',
    dueDate: '',
  });
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuizzes();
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

  const fetchQuizzes = async () => {
    try {
      const response = await api.get('/teacher/quizzes');
      setQuizzes(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch quizzes');
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      setError('');
      const response = await api.post('/teacher/quizzes/generate', {
        classId: formData.classId,
        topic: formData.topic,
        numberOfQuestions: formData.numberOfQuestions,
        subject: formData.subject,
      });
      setGeneratedQuestions(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate quiz');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    try {
      setError('');
      await api.post('/teacher/quizzes', {
        title: formData.title,
        classId: formData.classId,
        questions: generatedQuestions,
        dueDate: formData.dueDate,
        published: true,
      });
      fetchQuizzes();
      handleClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save quiz');
    }
  };

  const handleClose = () => {
    setOpen(false);
    setFormData({
      title: '',
      classId: '',
      topic: '',
      numberOfQuestions: 10,
      subject: '',
      dueDate: '',
    });
    setGeneratedQuestions([]);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Quiz Management</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
          Create Quiz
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
              <TableCell>Class</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {quizzes.map((quiz) => (
              <TableRow key={quiz._id}>
                <TableCell>{quiz.title}</TableCell>
                <TableCell>{quiz.class?.name || 'N/A'}</TableCell>
                <TableCell>{new Date(quiz.dueDate).toLocaleDateString()}</TableCell>
                <TableCell>{quiz.published ? 'Published' : 'Draft'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>Create Quiz</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
          <TextField
            fullWidth
            label="Topic"
            value={formData.topic}
            onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
            margin="normal"
            required
          />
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
            label="Number of Questions"
            value={formData.numberOfQuestions}
            onChange={(e) => setFormData({ ...formData, numberOfQuestions: parseInt(e.target.value) })}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            type="datetime-local"
            label="Due Date"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            margin="normal"
            required
            InputLabelProps={{ shrink: true }}
          />
          <Button
            variant="outlined"
            onClick={handleGenerate}
            disabled={generating}
            sx={{ mt: 2 }}
          >
            {generating ? 'Generating...' : 'Generate with AI'}
          </Button>
          {generatedQuestions.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6">Generated Questions ({generatedQuestions.length})</Typography>
              {generatedQuestions.map((q, idx) => (
                <Box key={idx} sx={{ mt: 1, p: 2, border: '1px solid #ccc', borderRadius: 1 }}>
                  <Typography><strong>{q.question}</strong></Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Options: {q.options?.join(', ')}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={generatedQuestions.length === 0}
          >
            Save & Publish
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default QuizManagement;
