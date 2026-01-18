import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
} from '@mui/material';
import { Assignment } from '@mui/icons-material';
import api from '../../utils/axios';

interface AssignmentItem {
  _id: string;
  title: string;
  class: { name: string };
  dueDate: string;
  submitted: boolean;
}

const AssignmentsView = () => {
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      // Fetch classes first, then get assignments from each class
      const classesResponse = await api.get('/student/classes');
      const classes = classesResponse.data.data || [];
      const allAssignments: AssignmentItem[] = [];
      
      for (const classItem of classes) {
        try {
          const contentResponse = await api.get(`/student/classes/${classItem._id}/content`);
          const assignments = contentResponse.data.data?.assignments || [];
          // Check submission status for each assignment
          for (const assignment of assignments) {
            try {
              const submissionsResponse = await api.get('/student/assignments');
              const submissions = submissionsResponse.data.data || [];
              const submission = submissions.find((s: any) => s.assignment === assignment._id);
              allAssignments.push({
                ...assignment,
                submitted: !!submission,
              });
            } catch (err) {
              allAssignments.push({
                ...assignment,
                submitted: false,
              });
            }
          }
        } catch (err) {
          console.error(`Failed to fetch content for class ${classItem._id}:`, err);
        }
      }
      
      setAssignments(allAssignments);
    } catch (err: any) {
      console.error('Failed to fetch assignments:', err);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Assignments
      </Typography>
      <Grid container spacing={3} sx={{ mt: 2 }}>
        {assignments.map((assignment) => (
          <Grid item xs={12} sm={6} md={4} key={assignment._id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{assignment.title}</Typography>
                <Typography color="textSecondary">{assignment.class?.name || 'N/A'}</Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Due: {new Date(assignment.dueDate).toLocaleDateString()}
                </Typography>
                <Chip
                  label={assignment.submitted ? 'Submitted' : 'Pending'}
                  color={assignment.submitted ? 'success' : 'warning'}
                  sx={{ mt: 1 }}
                />
                <Button
                  variant="contained"
                  startIcon={<Assignment />}
                  sx={{ mt: 2 }}
                  onClick={() => window.location.href = `/student/assignments/${assignment._id}`}
                >
                  {assignment.submitted ? 'View' : 'Submit'}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default AssignmentsView;
