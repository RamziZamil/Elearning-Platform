import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
} from '@mui/material';
import { School } from '@mui/icons-material';
import api from '../../utils/axios';

interface FlashcardSet {
  _id: string;
  title: string;
  topic: string;
  class: { name: string };
}

const FlashcardsView = () => {
  const [flashcards, setFlashcards] = useState<FlashcardSet[]>([]);

  useEffect(() => {
    fetchFlashcards();
  }, []);

  const fetchFlashcards = async () => {
    try {
      // Fetch classes first, then get flashcards from each class
      const classesResponse = await api.get('/student/classes');
      const classes = classesResponse.data.data || [];
      const allFlashcards: FlashcardSet[] = [];
      
      for (const classItem of classes) {
        try {
          const contentResponse = await api.get(`/student/classes/${classItem._id}/content`);
          const flashcards = contentResponse.data.data?.flashcards || [];
          allFlashcards.push(...flashcards);
        } catch (err) {
          console.error(`Failed to fetch content for class ${classItem._id}:`, err);
        }
      }
      
      setFlashcards(allFlashcards);
    } catch (err: any) {
      console.error('Failed to fetch flashcards:', err);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Study Flashcards
      </Typography>
      <Grid container spacing={3} sx={{ mt: 2 }}>
        {flashcards.map((flashcard) => (
          <Grid item xs={12} sm={6} md={4} key={flashcard._id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{flashcard.title}</Typography>
                <Typography color="textSecondary">{flashcard.topic}</Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Class: {flashcard.class?.name || 'N/A'}
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<School />}
                  sx={{ mt: 2 }}
                  onClick={() => window.location.href = `/student/flashcards/${flashcard._id}`}
                >
                  Study
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default FlashcardsView;
