import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
} from '@mui/material';
import { Visibility } from '@mui/icons-material';
import api from '../../utils/axios';

interface Class {
  _id: string;
  name: string;
  subject: string;
  teacher: { name: string };
}

const ClassesView = () => {
  const [classes, setClasses] = useState<Class[]>([]);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await api.get('/student/classes');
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
                  Teacher: {classItem.teacher?.name || 'N/A'}
                </Typography>
                <Button
                  size="small"
                  startIcon={<Visibility />}
                  sx={{ mt: 2 }}
                  href={`/student/classes/${classItem._id}`}
                >
                  View Content
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ClassesView;
