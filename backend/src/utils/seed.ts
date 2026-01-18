import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import User from '../models/User';
import PromptTemplate from '../models/PromptTemplate';
import { UserRole, ContentType } from '../types';
import { IB_SUBJECTS } from './IBSubjects';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || '');
    console.log('MongoDB Connected for seeding...');

    // Clear existing data (optional - comment out if you want to keep existing data)
    // await User.deleteMany({});
    // await PromptTemplate.deleteMany({});

    // Create default admin user
    const adminEmail = 'admin@school.com';
    const adminPassword = 'Admin123!'; // Change this in production
    
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const admin = await User.create({
        name: 'System Administrator',
        email: adminEmail,
        password: adminPassword,
        role: UserRole.ADMIN,
      });
      console.log('✅ Admin user created:');
      console.log(`   Email: ${adminEmail}`);
      console.log(`   Password: ${adminPassword}`);
      console.log('   ⚠️  Please change this password after first login!');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    // Create default prompt templates for common subjects
    const defaultSubjects = [
      'Mathematics: Analysis and Approaches (HL)',
      'Biology (HL)',
      'Chemistry (HL)',
      'Physics (HL)',
      'History (HL)',
      'English A: Language and Literature (HL)',
    ];

    const defaultPrompts = {
      [ContentType.FLASHCARD]: `You are an expert IB {subject} teacher. Generate flashcards in JSON format. Each flashcard should have a "question" and "answer" field. Make them educational, clear, and aligned with IB curriculum standards. Focus on key concepts, definitions, and important facts.`,
      
      [ContentType.QUIZ]: `You are an expert IB {subject} teacher. Generate quiz questions in JSON format. Each question should have: "question" (string), "options" (array of exactly 4 strings), "correctAnswer" (number 0-3 indicating the index of the correct option), "explanation" (string explaining why the answer is correct), and "type" ("multiple-choice"). Make questions challenging but fair, aligned with IB standards and assessment criteria.`,
      
      [ContentType.ASSIGNMENT]: `You are an expert IB {subject} teacher. Generate an assignment description that is appropriate for IB students. Include:
- Clear title
- Detailed description with learning objectives
- Assessment criteria aligned with IB standards
- Instructions for completion
- Expected outcomes

Format as JSON: {"title": "...", "description": "..."}`,
      
      [ContentType.FEEDBACK]: `You are an IB examiner for {subject}. Review the student's work and provide constructive feedback. Include:
- Overall assessment
- At least 5 detailed tips for improvement
- A predicted score based on IB criteria (0-7 scale for most subjects)

Format as JSON: {"feedback": "...", "tips": ["...", "..."], "predictedScore": number}`,
    };

    let templatesCreated = 0;
    for (const subject of defaultSubjects) {
      for (const [contentType, template] of Object.entries(defaultPrompts)) {
        const templateText = template.replace(/{subject}/g, subject);
        const existing = await PromptTemplate.findOne({
          subject,
          contentType: contentType as ContentType,
        });

        if (!existing) {
          await PromptTemplate.create({
            subject,
            contentType: contentType as ContentType,
            template: templateText,
          });
          templatesCreated++;
        }
      }
    }

    if (templatesCreated > 0) {
      console.log(`✅ Created ${templatesCreated} prompt templates`);
    } else {
      console.log('ℹ️  Prompt templates already exist');
    }

    console.log('\n✅ Seeding completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`   - Admin user: ${adminEmail}`);
    console.log(`   - Default subjects configured: ${defaultSubjects.length}`);
    console.log(`   - Prompt templates: ${templatesCreated} new templates created`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

export default seedDatabase;
