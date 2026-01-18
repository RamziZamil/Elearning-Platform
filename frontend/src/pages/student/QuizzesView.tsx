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
import { Quiz } from '@mui/icons-material';
import api from '../../utils/axios';

interface QuizItem {
  _id: string;
  title: string;
  class: { name: string };
  dueDate: string;
}

const QuizzesView = () => {
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      // Fetch classes first, then get quizzes from each class
      const classesResponse = await api.get('/student/classes');
      const classes = classesResponse.data.data || [];
      const allQuizzes: QuizItem[] = [];
      
      for (const classItem of classes) {
        try {
          const contentResponse = await api.get(`/student/classes/${classItem._id}/content`);
          const quizzes = contentResponse.data.data?.quizzes || [];
          allQuizzes.push(...quizzes);
        } catch (err) {
          console.error(`Failed to fetch content for class ${classItem._id}:`, err);
        }
      }
      
      setQuizzes(allQuizzes);
    } catch (err: any) {
      console.error('Failed to fetch quizzes:', err);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Available Quizzes
      </Typography>
      <Grid container spacing={3} sx={{ mt: 2 }}>
        {quizzes.map((quiz) => (
          <Grid item xs={12} sm={6} md={4} key={quiz._id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{quiz.title}</Typography>
                <Typography color="textSecondary">{quiz.class?.name || 'N/A'}</Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Due: {new Date(quiz.dueDate).toLocaleDateString()}
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Quiz />}
                  sx={{ mt: 2 }}
                  onClick={() => window.location.href = `/student/quizzes/${quiz._id}`}
                >
                  Take Quiz
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default QuizzesView;
