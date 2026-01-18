import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import { Visibility } from '@mui/icons-material';
import api from '../../utils/axios';

interface Class {
  _id: string;
  name: string;
  subject: string;
  students: Array<{ name: string; email: string }>;
}

const ClassesView = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await api.get('/teacher/classes');
      setClasses(response.data.data);
    } catch (err: any) {
      console.error('Failed to fetch classes:', err);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        My Classes
      </Typography>
      <Grid container spacing={3} sx={{ mt: 2 }}>
        {classes.map((classItem) => (
          <Grid item xs={12} sm={6} md={4} key={classItem._id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{classItem.name}</Typography>
                <Typography color="textSecondary">{classItem.subject}</Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {classItem.students?.length || 0} students
                </Typography>
                <Button
                  size="small"
                  startIcon={<Visibility />}
                  onClick={() => setSelectedClass(classItem)}
                  sx={{ mt: 2 }}
                >
                  View Details
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {selectedClass && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom>
            {selectedClass.name} - Students
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {selectedClass.students?.map((student, index) => (
                  <TableRow key={index}>
                    <TableCell>{student.name}</TableCell>
                    <TableCell>{student.email}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </Box>
  );
};

export default ClassesView;
