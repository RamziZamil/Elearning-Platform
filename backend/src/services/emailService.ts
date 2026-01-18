import nodemailer from 'nodemailer';

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendEmail = async (
  to: string,
  subject: string,
  html: string,
  text?: string
): Promise<void> => {
  if (process.env.TEST_MODE === 'true') {
    console.log('TEST MODE - Email would be sent:');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('Body:', text || html);
    return;
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      text: text || html.replace(/<[^>]*>/g, ''),
      html,
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send email');
  }
};

export const sendNewContentNotification = async (
  studentEmail: string,
  studentName: string,
  contentType: string,
  contentTitle: string,
  className: string,
  dueDate?: Date
): Promise<void> => {
  const dueDateText = dueDate
    ? ` Due date: ${dueDate.toLocaleDateString()}`
    : '';
  
  const html = `
    <h2>New ${contentType} Available</h2>
    <p>Hello ${studentName},</p>
    <p>A new ${contentType} has been published for your class: <strong>${className}</strong></p>
    <p><strong>Title:</strong> ${contentTitle}${dueDateText}</p>
    <p>Please log in to your account to access it.</p>
    <p>Best regards,<br>E-Learning Platform</p>
  `;

  await sendEmail(
    studentEmail,
    `New ${contentType} in ${className}`,
    html
  );
};

export const sendDeadlineReminder = async (
  studentEmail: string,
  studentName: string,
  contentType: string,
  contentTitle: string,
  className: string,
  dueDate: Date
): Promise<void> => {
  const html = `
    <h2>Reminder: ${contentType} Due Soon</h2>
    <p>Hello ${studentName},</p>
    <p>This is a reminder that your ${contentType} "<strong>${contentTitle}</strong>" in <strong>${className}</strong> is due on ${dueDate.toLocaleDateString()}.</p>
    <p>Please make sure to submit it before the deadline.</p>
    <p>Best regards,<br>E-Learning Platform</p>
  `;

  await sendEmail(
    studentEmail,
    `Reminder: ${contentType} Due Soon - ${contentTitle}`,
    html
  );
};

export const sendAssignmentGradedNotification = async (
  studentEmail: string,
  studentName: string,
  assignmentTitle: string,
  className: string,
  grade?: number,
  feedback?: string
): Promise<void> => {
  const gradeText = grade !== undefined ? `<p><strong>Grade:</strong> ${grade}</p>` : '';
  const feedbackText = feedback ? `<p><strong>Feedback:</strong> ${feedback}</p>` : '';
  
  const html = `
    <h2>Assignment Graded</h2>
    <p>Hello ${studentName},</p>
    <p>Your assignment "<strong>${assignmentTitle}</strong>" in <strong>${className}</strong> has been graded.</p>
    ${gradeText}
    ${feedbackText}
    <p>Please log in to view detailed feedback.</p>
    <p>Best regards,<br>E-Learning Platform</p>
  `;

  await sendEmail(
    studentEmail,
    `Assignment Graded: ${assignmentTitle}`,
    html
  );
};
