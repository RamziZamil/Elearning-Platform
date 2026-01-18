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
} from '@mui/material';
import { Add, Edit, Delete, Upload, Download } from '@mui/icons-material';
import api from '../../utils/axios';

interface ResourceMaterial {
  _id: string;
  title: string;
  subject: string;
  content: string;
  fileUrl?: string;
  uploadedBy: { name: string };
  createdAt: string;
}

const ResourceMaterials = () => {
  const [materials, setMaterials] = useState<ResourceMaterial[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<ResourceMaterial | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    content: '',
    fileUrl: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMaterials();
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const response = await api.get('/admin/subjects');
      setSubjects(response.data.data);
    } catch (err: any) {
      console.error('Failed to fetch subjects:', err);
    }
  };

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/resources');
      setMaterials(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch materials');
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (material?: ResourceMaterial) => {
    if (material) {
      setEditingMaterial(material);
      setFormData({
        title: material.title,
        subject: material.subject,
        content: material.content,
        fileUrl: material.fileUrl || '',
      });
      setSelectedFile(null);
    } else {
      setEditingMaterial(null);
      setFormData({
        title: '',
        subject: '',
        content: '',
        fileUrl: '',
      });
      setSelectedFile(null);
    }
    setOpen(true);
    setError('');
  };

  const handleClose = () => {
    setOpen(false);
    setEditingMaterial(null);
  };

  const handleSubmit = async () => {
    try {
      setError('');
      
      if (!formData.title || !formData.subject) {
        setError('Title and subject are required');
        return;
      }

      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('subject', formData.subject);
      submitData.append('content', formData.content);
      
      if (selectedFile) {
        if (selectedFile.size > 10 * 1024 * 1024) {
          setError('File size exceeds 10MB limit');
          return;
        }
        submitData.append('file', selectedFile);
      } else if (formData.fileUrl) {
        submitData.append('fileUrl', formData.fileUrl);
      }

      const config = {
        timeout: 5 * 60 * 1000, // 5 minutes timeout
        onUploadProgress: (progressEvent: any) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`Upload progress: ${percentCompleted}%`);
        },
      };

      if (editingMaterial) {
        await api.put(`/admin/resources/${editingMaterial._id}`, submitData, config);
      } else {
        await api.post('/admin/resources', submitData, config);
      }
      fetchMaterials();
      handleClose();
    } catch (err: any) {
      console.error('Upload error:', err);
      if (err.code === 'ECONNABORTED') {
        setError('Upload timeout. Please try again with a smaller file.');
      } else if (err.message === 'Network Error' || err.code === 'ERR_CONNECTION_RESET') {
        setError('Connection error. Please check your internet connection and try again.');
      } else {
        setError(err.response?.data?.message || err.message || 'Failed to save material');
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this resource material?')) {
      try {
        await api.delete(`/admin/resources/${id}`);
        fetchMaterials();
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to delete material');
      }
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Resource Materials</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>
          Add Material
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
              <TableCell>Subject</TableCell>
              <TableCell>Content Preview</TableCell>
              <TableCell>File</TableCell>
              <TableCell>Uploaded By</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {materials.map((material) => (
              <TableRow key={material._id}>
                <TableCell>{material.title}</TableCell>
                <TableCell>{material.subject}</TableCell>
                <TableCell>{material.content ? material.content.substring(0, 50) + '...' : 'No content'}</TableCell>
                <TableCell>
                  {material.fileUrl ? (
                    <Button
                      size="small"
                      startIcon={<Download />}
                      href={material.fileUrl}
                      target="_blank"
                    >
                      Download
                    </Button>
                  ) : (
                    'No file'
                  )}
                </TableCell>
                <TableCell>{material.uploadedBy?.name || 'N/A'}</TableCell>
                <TableCell>
                  <IconButton size="small" onClick={() => handleOpen(material)}>
                    <Edit />
                  </IconButton>
                  <IconButton size="small" onClick={() => handleDelete(material._id)}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>{editingMaterial ? 'Edit Resource Material' : 'Add Resource Material'}</DialogTitle>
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
            multiline
            rows={6}
            label="Content/Description (optional if uploading file)"
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            margin="normal"
            placeholder="Paste or type the resource material content here, or leave empty if uploading a file..."
          />
          <Box sx={{ mt: 2, mb: 2 }}>
            <input
              accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.zip,.rar,application/pdf"
              style={{ display: 'none' }}
              id="file-upload"
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  console.log('File selected:', {
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    lastModified: file.lastModified
                  });
                  if (file.size > 10 * 1024 * 1024) {
                    setError('File size exceeds 10MB limit');
                    return;
                  }
                  setSelectedFile(file);
                  setFormData({ ...formData, fileUrl: '' }); // Clear URL if file selected
                  setError(''); // Clear any previous errors
                }
              }}
            />
            <label htmlFor="file-upload">
              <Button
                variant="outlined"
                component="span"
                startIcon={<Upload />}
                fullWidth
                sx={{ mb: 1 }}
              >
                {selectedFile ? `Selected: ${selectedFile.name}` : 'Upload File'}
              </Button>
            </label>
            {selectedFile && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                File: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
              </Typography>
            )}
          </Box>
          <TextField
            fullWidth
            label="Or File URL (if not uploading file)"
            value={formData.fileUrl}
            onChange={(e) => {
              setFormData({ ...formData, fileUrl: e.target.value });
              setSelectedFile(null); // Clear file if URL entered
            }}
            margin="normal"
            placeholder="Link to external file (Google Drive, Dropbox, etc.)"
            disabled={!!selectedFile}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingMaterial ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ResourceMaterials;
