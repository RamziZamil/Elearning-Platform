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

interface Assignment {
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

const AssignmentManagement = () => {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    classId: '',
    topic: '',
    subject: '',
    dueDate: '',
  });
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAssignments();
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

  const fetchAssignments = async () => {
    try {
      const response = await api.get('/teacher/assignments');
      setAssignments(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch assignments');
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      setError('');
      const response = await api.post('/teacher/assignments/generate', {
        classId: formData.classId,
        topic: formData.topic,
        subject: formData.subject,
      });
      setGeneratedContent(response.data.data);
      setFormData({ ...formData, title: response.data.data.title, description: response.data.data.description });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate assignment');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    try {
      setError('');
      await api.post('/teacher/assignments', {
        title: formData.title,
        description: formData.description,
        classId: formData.classId,
        dueDate: formData.dueDate,
        published: true,
      });
      fetchAssignments();
      handleClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save assignment');
    }
  };

  const handleClose = () => {
    setOpen(false);
    setFormData({
      title: '',
      description: '',
      classId: '',
      topic: '',
      subject: '',
      dueDate: '',
    });
    setGeneratedContent(null);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Assignment Management</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
          Create Assignment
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
            {assignments.map((assignment) => (
              <TableRow key={assignment._id}>
                <TableCell>{assignment.title}</TableCell>
                <TableCell>{assignment.class?.name || 'N/A'}</TableCell>
                <TableCell>{new Date(assignment.dueDate).toLocaleDateString()}</TableCell>
                <TableCell>{assignment.published ? 'Published' : 'Draft'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>Create Assignment</DialogTitle>
        <DialogContent>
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
          <Button
            variant="outlined"
            onClick={handleGenerate}
            disabled={generating}
            sx={{ mt: 2 }}
          >
            {generating ? 'Generating...' : 'Generate with AI'}
          </Button>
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
            multiline
            rows={6}
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save & Publish
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AssignmentManagement;
