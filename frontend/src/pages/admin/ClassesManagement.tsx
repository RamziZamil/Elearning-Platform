import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Chip,
  OutlinedInput,
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import api from '../../utils/axios';

interface Class {
  _id: string;
  name: string;
  subject: string;
  teacher: { _id?: string; name: string; email: string };
  students: Array<{ _id?: string; name: string; email: string }>;
}

interface Teacher {
  _id: string;
  name: string;
  email: string;
}

interface Student {
  _id: string;
  name: string;
  email: string;
}

const ClassesManagement = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    teacherId: '',
    studentIds: [] as string[],
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClasses();
    fetchSubjects();
    fetchTeachers();
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/admin/users?role=student');
      setStudents(response.data.data);
    } catch (err: any) {
      console.error('Failed to fetch students:', err);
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

  const fetchTeachers = async () => {
    try {
      const response = await api.get('/admin/users?role=teacher');
      setTeachers(response.data.data);
    } catch (err: any) {
      console.error('Failed to fetch teachers:', err);
    }
  };

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/classes');
      setClasses(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch classes');
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (classItem?: Class) => {
    if (classItem) {
      setEditingClass(classItem);
      // Try to get teacher ID from the class object
      let teacherId = '';
      if (typeof classItem.teacher === 'string') {
        teacherId = classItem.teacher;
      } else if (classItem.teacher?._id) {
        teacherId = classItem.teacher._id;
      } else {
        // Find teacher by name/email as fallback
        const foundTeacher = teachers.find(
          t => t.name === classItem.teacher?.name || t.email === classItem.teacher?.email
        );
        teacherId = foundTeacher?._id || '';
      }
      // Get student IDs
      const studentIds = classItem.students?.map((s: any) => 
        typeof s === 'string' ? s : s._id
      ) || [];
      setFormData({
        name: classItem.name,
        subject: classItem.subject,
        teacherId: teacherId,
        studentIds: studentIds,
      });
    } else {
      setEditingClass(null);
      setFormData({
        name: '',
        subject: '',
        teacherId: '',
        studentIds: [],
      });
    }
    setOpen(true);
    setError('');
  };

  const handleClose = () => {
    setOpen(false);
    setEditingClass(null);
  };

  const handleSubmit = async () => {
    try {
      setError('');
      const submitData = {
        name: formData.name,
        subject: formData.subject,
        teacherId: formData.teacherId,
        studentIds: formData.studentIds,
      };
      if (editingClass) {
        await api.put(`/admin/classes/${editingClass._id}`, submitData);
      } else {
        await api.post('/admin/classes', submitData);
      }
      fetchClasses();
      handleClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save class');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this class?')) {
      try {
        await api.delete(`/admin/classes/${id}`);
        fetchClasses();
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to delete class');
      }
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Classes Management</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>
          Add Class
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
              <TableCell>Name</TableCell>
              <TableCell>Subject</TableCell>
              <TableCell>Teacher</TableCell>
              <TableCell>Students</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {classes.map((classItem) => (
              <TableRow key={classItem._id}>
                <TableCell>{classItem.name}</TableCell>
                <TableCell>{classItem.subject}</TableCell>
                <TableCell>{classItem.teacher?.name || 'N/A'}</TableCell>
                <TableCell>{classItem.students?.length || 0}</TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => handleOpen(classItem)}>
                    <Edit />
                  </IconButton>
                  <IconButton size="small" onClick={() => handleDelete(classItem._id)}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingClass ? 'Edit Class' : 'Add Class'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
          <FormControl fullWidth margin="normal" required>
            <InputLabel>Teacher</InputLabel>
            <Select
              value={formData.teacherId}
              onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
              label="Teacher"
            >
              {teachers.map((teacher) => (
                <MenuItem key={teacher._id} value={teacher._id}>
                  {teacher.name} ({teacher.email})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth margin="normal">
            <InputLabel>Students</InputLabel>
            <Select
              multiple
              value={formData.studentIds}
              onChange={(e) => setFormData({ ...formData, studentIds: e.target.value as string[] })}
              input={<OutlinedInput label="Students" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((value) => {
                    const student = students.find(s => s._id === value);
                    return <Chip key={value} label={student?.name || value} />;
                  })}
                </Box>
              )}
            >
              {students.map((student) => (
                <MenuItem key={student._id} value={student._id}>
                  {student.name} ({student.email})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingClass ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ClassesManagement;
