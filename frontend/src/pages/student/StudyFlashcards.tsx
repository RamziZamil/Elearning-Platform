import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Card,
  CardContent,
  IconButton,
  Alert,
  CircularProgress,
  Chip,
} from '@mui/material';
import { ArrowBack, ArrowForward, Refresh } from '@mui/icons-material';
import api from '../../utils/axios';

interface Flashcard {
  question: string;
  answer: string;
}

interface FlashcardSet {
  _id: string;
  title: string;
  topic: string;
  cards: Flashcard[];
}

const StudyFlashcards = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [flashcardSet, setFlashcardSet] = useState<FlashcardSet | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFlashcards();
  }, [id]);

  const fetchFlashcards = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/student/flashcards`);
      const flashcards = response.data.data || [];
      const found = flashcards.find((f: any) => f._id === id);
      if (found) {
        setFlashcardSet(found);
      } else {
        setError('Flashcard set not found');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load flashcards');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (flashcardSet && currentIndex < flashcardSet.cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowAnswer(false);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowAnswer(false);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setShowAnswer(false);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!flashcardSet || flashcardSet.cards.length === 0) {
    return (
      <Box>
        <Alert severity="error">{error || 'Flashcard set not found or empty'}</Alert>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/student/flashcards')} sx={{ mt: 2 }}>
          Back to Flashcards
        </Button>
      </Box>
    );
  }

  const currentCard = flashcardSet.cards[currentIndex];

  return (
    <Box>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/student/flashcards')} sx={{ mb: 2 }}>
        Back
      </Button>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">{flashcardSet.title}</Typography>
        <Chip label={`${currentIndex + 1} / ${flashcardSet.cards.length}`} />
      </Box>
      <Paper
        sx={{
          minHeight: '400px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          p: 4,
          cursor: 'pointer',
        }}
        onClick={() => setShowAnswer(!showAnswer)}
      >
        <Card sx={{ width: '100%', maxWidth: '600px' }}>
          <CardContent>
            {!showAnswer ? (
              <Box>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Question
                </Typography>
                <Typography variant="h5">{currentCard.question}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Click to reveal answer
                </Typography>
              </Box>
            ) : (
              <Box>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Answer
                </Typography>
                <Typography variant="h5">{currentCard.answer}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Click to hide answer
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Paper>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={handlePrevious}
          disabled={currentIndex === 0}
        >
          Previous
        </Button>
        <Button startIcon={<Refresh />} onClick={handleRestart}>
          Restart
        </Button>
        <Button
          endIcon={<ArrowForward />}
          onClick={handleNext}
          disabled={currentIndex === flashcardSet.cards.length - 1}
        >
          Next
        </Button>
      </Box>
    </Box>
  );
};

export default StudyFlashcards;
