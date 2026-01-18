import Quiz from '../models/Quiz';
import Assignment from '../models/Assignment';
import User from '../models/User';
import Class from '../models/Class';
import { sendDeadlineReminder } from '../services/emailService';

export const checkDeadlines = async (): Promise<void> => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 1);

    // Find quizzes due tomorrow
    const quizzesDue = await Quiz.find({
      published: true,
      dueDate: {
        $gte: tomorrow,
        $lt: dayAfter,
      },
    }).populate('class', 'name');

    // Find assignments due tomorrow
    const assignmentsDue = await Assignment.find({
      published: true,
      dueDate: {
        $gte: tomorrow,
        $lt: dayAfter,
      },
    }).populate('class', 'name');

    // Send reminders for quizzes
    for (const quiz of quizzesDue) {
      const classData = quiz.class as any;
      const students = await User.find({ classes: classData._id });
      
      for (const student of students) {
        // Check if student hasn't submitted
        const QuizSubmission = (await import('../models/QuizSubmission')).default;
        const submission = await QuizSubmission.findOne({
          student: student._id,
          quiz: quiz._id,
        });

        if (!submission) {
          await sendDeadlineReminder(
            student.email,
            student.name,
            'Quiz',
            quiz.title,
            classData.name,
            quiz.dueDate
          );
        }
      }
    }

    // Send reminders for assignments
    for (const assignment of assignmentsDue) {
      const classData = assignment.class as any;
      const students = await User.find({ classes: classData._id });
      
      for (const student of students) {
        // Check if student hasn't submitted
        const AssignmentSubmission = (await import('../models/AssignmentSubmission')).default;
        const submission = await AssignmentSubmission.findOne({
          student: student._id,
          assignment: assignment._id,
        });

        if (!submission) {
          await sendDeadlineReminder(
            student.email,
            student.name,
            'Assignment',
            assignment.title,
            classData.name,
            assignment.dueDate
          );
        }
      }
    }

    console.log(`Deadline check completed. Found ${quizzesDue.length} quizzes and ${assignmentsDue.length} assignments due tomorrow.`);
  } catch (error) {
    console.error('Error checking deadlines:', error);
  }
};
