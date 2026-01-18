import OpenAI from 'openai';
import { ContentType } from '../types';

const getOpenAI = (): OpenAI => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not set in environment variables');
  }
  return new OpenAI({
    apiKey,
  });
};

export interface GenerateFlashcardsParams {
  topic: string;
  numberOfCards: number;
  subject: string;
  resourceContent?: string;
  promptTemplate?: string;
}

export interface GenerateQuizParams {
  topic: string;
  numberOfQuestions: number;
  subject: string;
  resourceContent?: string;
  promptTemplate?: string;
}

export interface GenerateAssignmentParams {
  topic: string;
  subject: string;
  resourceContent?: string;
  promptTemplate?: string;
}

export interface GenerateFeedbackParams {
  workType: string;
  subject: string;
  studentWork: string;
  promptTemplate?: string;
}

const getDefaultPrompt = (contentType: ContentType, subject: string): string => {
  const basePrompts: Record<ContentType, string> = {
    [ContentType.FLASHCARD]: `You are an expert IB ${subject} teacher. Generate flashcards in JSON format. Each flashcard should have a "question" and "answer" field. Make them educational and aligned with IB curriculum standards.`,
    [ContentType.QUIZ]: `You are an expert IB ${subject} teacher. Generate quiz questions in JSON format. Each question should have: "question" (string), "options" (array of 4 strings), "correctAnswer" (number 0-3), "explanation" (string), and "type" ("multiple-choice"). Make them challenging but fair, aligned with IB standards.`,
    [ContentType.ASSIGNMENT]: `You are an expert IB ${subject} teacher. Generate an assignment description that is appropriate for IB students. Include clear instructions, learning objectives, and assessment criteria.`,
    [ContentType.FEEDBACK]: `You are an IB examiner for ${subject}. Provide constructive feedback on the student's work. Include at least 5 detailed tips for improvement and a predicted score based on IB criteria. Format your response as JSON with "feedback" (string), "tips" (array of strings), and "predictedScore" (number).`,
  };
  return basePrompts[contentType];
};

const parseJSONResponse = (text: string): any => {
  try {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }
    // Try direct JSON parse
    return JSON.parse(text);
  } catch (error) {
    // If JSON parsing fails, try to extract structured data from text
    console.error('Failed to parse JSON, attempting text extraction:', error);
    return { raw: text };
  }
};

export const generateFlashcards = async (
  params: GenerateFlashcardsParams
): Promise<Array<{ question: string; answer: string }>> => {
  const prompt = params.promptTemplate || getDefaultPrompt(ContentType.FLASHCARD, params.subject);
  
  const fullPrompt = `${prompt}\n\nTopic: ${params.topic}\nNumber of flashcards: ${params.numberOfCards}\n${
    params.resourceContent ? `\nReference Material:\n${params.resourceContent.substring(0, 3000)}\n` : ''
  }\n\nGenerate exactly ${params.numberOfCards} flashcards. Return as JSON array: [{"question": "...", "answer": "..."}, ...]`;

  try {
    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert IB educator. Always respond with valid JSON.',
        },
        {
          role: 'user',
          content: fullPrompt,
        },
      ],
      temperature: 0.7,
    });

    const responseText = completion.choices[0]?.message?.content || '';
    const parsed = parseJSONResponse(responseText);
    
    if (Array.isArray(parsed)) {
      return parsed.slice(0, params.numberOfCards);
    }
    
    // Fallback: try to extract cards from raw text
    return [{ question: 'Generated', answer: responseText }];
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error('Failed to generate flashcards');
  }
};

export const generateQuiz = async (
  params: GenerateQuizParams
): Promise<Array<{
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  type: 'multiple-choice' | 'short-answer';
}>> => {
  const prompt = params.promptTemplate || getDefaultPrompt(ContentType.QUIZ, params.subject);
  
  const fullPrompt = `${prompt}\n\nTopic: ${params.topic}\nNumber of questions: ${params.numberOfQuestions}\n${
    params.resourceContent ? `\nReference Material:\n${params.resourceContent.substring(0, 3000)}\n` : ''
  }\n\nGenerate exactly ${params.numberOfQuestions} questions. Return as JSON array with format: [{"question": "...", "options": ["...", "...", "...", "..."], "correctAnswer": 0, "explanation": "...", "type": "multiple-choice"}, ...]`;

  try {
    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert IB educator. Always respond with valid JSON.',
        },
        {
          role: 'user',
          content: fullPrompt,
        },
      ],
      temperature: 0.7,
    });

    const responseText = completion.choices[0]?.message?.content || '';
    const parsed = parseJSONResponse(responseText);
    
    if (Array.isArray(parsed)) {
      return parsed.slice(0, params.numberOfQuestions).map((q: any) => ({
        question: q.question || '',
        options: q.options || [],
        correctAnswer: q.correctAnswer ?? 0,
        explanation: q.explanation || '',
        type: q.type || 'multiple-choice',
      }));
    }
    
    throw new Error('Invalid quiz format received');
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error('Failed to generate quiz');
  }
};

export const generateAssignment = async (
  params: GenerateAssignmentParams
): Promise<{ title: string; description: string }> => {
  const prompt = params.promptTemplate || getDefaultPrompt(ContentType.ASSIGNMENT, params.subject);
  
  const fullPrompt = `${prompt}\n\nTopic: ${params.topic}\n${
    params.resourceContent ? `\nReference Material:\n${params.resourceContent.substring(0, 3000)}\n` : ''
  }\n\nGenerate an assignment. Return as JSON: {"title": "...", "description": "..."}`;

  try {
    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert IB educator. Always respond with valid JSON.',
        },
        {
          role: 'user',
          content: fullPrompt,
        },
      ],
      temperature: 0.7,
    });

    const responseText = completion.choices[0]?.message?.content || '';
    const parsed = parseJSONResponse(responseText);
    
    return {
      title: parsed.title || params.topic,
      description: parsed.description || parsed.raw || 'Assignment description',
    };
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error('Failed to generate assignment');
  }
};

export const generateFeedback = async (
  params: GenerateFeedbackParams
): Promise<{ feedback: string; tips: string[]; predictedScore: number }> => {
  const prompt = params.promptTemplate || getDefaultPrompt(ContentType.FEEDBACK, params.subject);
  
  const fullPrompt = `${prompt}\n\nWork Type: ${params.workType}\nStudent Work:\n${params.studentWork.substring(0, 4000)}\n\nProvide detailed feedback.`;

  try {
    const openai = getOpenAI();
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert IB examiner. Always respond with valid JSON.',
        },
        {
          role: 'user',
          content: fullPrompt,
        },
      ],
      temperature: 0.7,
    });

    const responseText = completion.choices[0]?.message?.content || '';
    const parsed = parseJSONResponse(responseText);
    
    return {
      feedback: parsed.feedback || responseText,
      tips: Array.isArray(parsed.tips) ? parsed.tips : [],
      predictedScore: parsed.predictedScore || 0,
    };
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error('Failed to generate feedback');
  }
};
