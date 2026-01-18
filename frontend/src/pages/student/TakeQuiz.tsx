import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Alert,
  CircularProgress,
  Card,
  CardContent,
} from '@mui/material';
import { ArrowBack, Send } from '@mui/icons-material';
import api from '../../utils/axios';

interface Question {
  question: string;
  options: string[];
  type: 'multiple-choice' | 'short-answer';
  correctAnswer?: number;
  explanation?: string;
}

interface Quiz {
  _id: string;
  title: string;
  questions: Question[];
  dueDate: string;
  submission?: any;
}

const TakeQuiz = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, number | string>>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetchQuiz();
  }, [id]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/student/quizzes/${id}`);
      setQuiz(response.data.data.quiz);
      if (response.data.data.submission) {
        setSubmitted(true);
        setAnswers(
          response.data.data.submission.answers.reduce(
            (acc: Record<number, number | string>, ans: any) => {
              acc[ans.questionIndex] = ans.answer;
              return acc;
            },
            {}
          )
        );
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!quiz) return;

    const answersArray = Object.entries(answers).map(([index, answer]) => ({
      questionIndex: parseInt(index),
      answer,
    }));

    try {
      setSubmitting(true);
      setError('');
      await api.post(`/student/quizzes/${id}/submit`, { answers: answersArray });
      setSubmitted(true);
      // Reload to get results
      await fetchQuiz();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit quiz');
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

  if (!quiz) {
    return (
      <Box>
        <Alert severity="error">Quiz not found</Alert>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/student/quizzes')} sx={{ mt: 2 }}>
          Back to Quizzes
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/student/quizzes')} sx={{ mb: 2 }}>
        Back
      </Button>
      <Typography variant="h4" gutterBottom>
        {quiz.title}
      </Typography>
      {submitted && quiz.submission && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Quiz submitted! Your score: {quiz.submission.score.toFixed(1)}%
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {new Date(quiz.dueDate) < new Date() && !submitted && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          This quiz deadline has passed
        </Alert>
      )}
      <Box sx={{ mt: 3 }}>
        {quiz.questions.map((question, index) => (
          <Card key={index} sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Question {index + 1}: {question.question}
              </Typography>
              {question.type === 'multiple-choice' ? (
                <FormControl component="fieldset" disabled={submitted}>
                  <RadioGroup
                    value={answers[index]?.toString() || ''}
                    onChange={(e) => setAnswers({ ...answers, [index]: parseInt(e.target.value) })}
                  >
                    {question.options?.map((option, optIndex) => (
                      <FormControlLabel
                        key={optIndex}
                        value={optIndex.toString()}
                        control={<Radio />}
                        label={option}
                      />
                    ))}
                  </RadioGroup>
                </FormControl>
              ) : (
                <Typography>Short answer questions not yet implemented</Typography>
              )}
              {submitted && question.correctAnswer !== undefined && (
                <Box sx={{ mt: 2 }}>
                  <Typography
                    variant="body2"
                    color={answers[index] === question.correctAnswer ? 'success.main' : 'error.main'}
                  >
                    {answers[index] === question.correctAnswer ? '✓ Correct' : '✗ Incorrect'}
                  </Typography>
                  {question.explanation && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      Explanation: {question.explanation}
                    </Typography>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        ))}
      </Box>
      {!submitted && (
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            size="large"
            startIcon={submitting ? <CircularProgress size={20} /> : <Send />}
            onClick={handleSubmit}
            disabled={submitting || Object.keys(answers).length !== quiz.questions.length}
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default TakeQuiz;
