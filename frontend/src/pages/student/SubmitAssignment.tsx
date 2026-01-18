import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Card,
  CardContent,
} from '@mui/material';
import { ArrowBack, Send, Upload, Download } from '@mui/icons-material';
import api from '../../utils/axios';

interface Assignment {
  _id: string;
  title: string;
  description: string;
  dueDate: string;
  submission?: any;
}

const SubmitAssignment = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [content, setContent] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetchAssignment();
  }, [id]);

  const fetchAssignment = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/student/assignments`);
      const assignments = response.data.data || [];
      const found = assignments.find((a: any) => a._id === id);
      if (found) {
        setAssignment(found);
        if (found.submission) {
          setSubmitted(true);
          setContent(found.submission.content || '');
          setFileUrl(found.submission.fileUrl || '');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load assignment');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!assignment) return;

    try {
      setSubmitting(true);
      setError('');
      const submitData = new FormData();
      submitData.append('content', content);
      
      if (selectedFile) {
        submitData.append('file', selectedFile);
      } else if (fileUrl) {
        submitData.append('fileUrl', fileUrl);
      }

      await api.post(`/student/assignments/${id}/submit`, submitData);
      setSubmitted(true);
      setSelectedFile(null);
      await fetchAssignment();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!assignment) {
    return (
      <Box>
        <Alert severity="error">Assignment not found</Alert>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/student/assignments')} sx={{ mt: 2 }}>
          Back to Assignments
        </Button>
      </Box>
    );
  }

  const isPastDue = new Date(assignment.dueDate) < new Date();

  return (
    <Box>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/student/assignments')} sx={{ mb: 2 }}>
        Back
      </Button>
      <Typography variant="h4" gutterBottom>
        {assignment.title}
      </Typography>
      {submitted && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Assignment submitted successfully!
          {assignment.submission?.graded && (
            <Typography variant="body2" sx={{ mt: 1 }}>
              Grade: {assignment.submission.grade} / 100
              {assignment.submission.feedback && (
                <Box sx={{ mt: 1 }}>
                  <strong>Feedback:</strong> {assignment.submission.feedback}
                </Box>
              )}
            </Typography>
          )}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {isPastDue && !submitted && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          This assignment deadline has passed
        </Alert>
      )}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Description
          </Typography>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
            {assignment.description}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Due Date: {new Date(assignment.dueDate).toLocaleString()}
          </Typography>
        </CardContent>
      </Card>
      {!submitted ? (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Your Submission
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={8}
            label="Content (optional if uploading file)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            margin="normal"
            placeholder="Enter your assignment content here, or leave empty if uploading a file..."
          />
          <Box sx={{ mt: 2, mb: 2 }}>
            <input
              accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.zip,.rar"
              style={{ display: 'none' }}
              id="assignment-file-upload"
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setSelectedFile(file);
                  setFileUrl(''); // Clear URL if file selected
                }
              }}
            />
            <label htmlFor="assignment-file-upload">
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
            value={fileUrl}
            onChange={(e) => {
              setFileUrl(e.target.value);
              setSelectedFile(null); // Clear file if URL entered
            }}
            margin="normal"
            placeholder="Paste a link to your file (Google Drive, Dropbox, etc.)"
            disabled={!!selectedFile}
            helperText="Upload a file or provide a URL link"
          />
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={submitting ? <CircularProgress size={20} /> : <Send />}
              onClick={handleSubmit}
              disabled={submitting || (!content.trim() && !selectedFile && !fileUrl)}
            >
              {submitting ? 'Submitting...' : 'Submit Assignment'}
            </Button>
          </Box>
        </Paper>
      ) : (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Your Submission
          </Typography>
          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', mb: 2 }}>
            {content}
          </Typography>
          {fileUrl && (
            <Button
              variant="outlined"
              startIcon={<Download />}
              href={fileUrl}
              target="_blank"
              sx={{ mt: 2 }}
            >
              Download File
            </Button>
          )}
        </Paper>
      )}
    </Box>
  );
};

export default SubmitAssignment;
