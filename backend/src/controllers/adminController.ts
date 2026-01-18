import { Response } from 'express';
import User from '../models/User';
import Class from '../models/Class';
import PromptTemplate from '../models/PromptTemplate';
import ResourceMaterial from '../models/ResourceMaterial';
import Quiz from '../models/Quiz';
import Assignment from '../models/Assignment';
import FlashcardSet from '../models/FlashcardSet';
import QuizSubmission from '../models/QuizSubmission';
import AssignmentSubmission from '../models/AssignmentSubmission';
import { AuthRequest } from '../middleware/auth';
import { UserRole, ContentType } from '../types';
import * as XLSX from 'xlsx';
import { IB_SUBJECTS } from '../utils/IBSubjects';

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { role, classId } = req.query;
    let query: any = {};
    
    if (role) {
      query.role = role;
    }
    
    if (classId) {
      query.$or = [
        { classes: classId },
        { classesTaught: classId },
      ];
    }

    const users = await User.find(query).select('-password').populate('classes', 'name subject');
    res.status(200).json({ success: true, data: users });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create user
// @route   POST /api/admin/users
// @access  Private/Admin
export const createUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, classIds } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    const userData: any = { name, email, password, role };
    
    if (role === UserRole.STUDENT && classIds) {
      userData.classes = classIds;
    } else if (role === UserRole.TEACHER && classIds) {
      userData.classesTaught = classIds;
    }

    const user = await User.create(userData);
    res.status(201).json({ success: true, data: user });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { classIds } = req.body;
    let updateData: any = { ...req.body };
    delete updateData.classIds;

    if (classIds) {
      if (req.body.role === UserRole.STUDENT) {
        updateData.classes = classIds;
      } else if (req.body.role === UserRole.TEACHER) {
        updateData.classesTaught = classIds;
      }
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all classes
// @route   GET /api/admin/classes
// @access  Private/Admin
export const getClasses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const classes = await Class.find()
      .populate('teacher', 'name email')
      .populate('students', 'name email');
    res.status(200).json({ success: true, data: classes });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create class
// @route   POST /api/admin/classes
// @access  Private/Admin
export const createClass = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, subject, teacherId, studentIds } = req.body;

    const classData: any = {
      name,
      subject,
      teacher: teacherId,
      students: studentIds || [],
    };

    const newClass = await Class.create(classData);
    
    // Update teacher's classesTaught
    await User.findByIdAndUpdate(teacherId, {
      $addToSet: { classesTaught: newClass._id },
    });

    // Update students' classes
    if (studentIds && studentIds.length > 0) {
      await User.updateMany(
        { _id: { $in: studentIds } },
        { $addToSet: { classes: newClass._id } }
      );
    }

    const populatedClass = await Class.findById(newClass._id)
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    res.status(201).json({ success: true, data: populatedClass });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update class
// @route   PUT /api/admin/classes/:id
// @access  Private/Admin
export const updateClass = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentIds, teacherId } = req.body;
    const classId = req.params.id;

    const updateData: any = { ...req.body };
    delete updateData.studentIds;
    delete updateData.teacherId;

    if (teacherId) {
      updateData.teacher = teacherId;
    }

    const updatedClass = await Class.findByIdAndUpdate(classId, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedClass) {
      res.status(404).json({ message: 'Class not found' });
      return;
    }

    // Update student enrollments if provided
    if (studentIds) {
      updatedClass.students = studentIds;
      await updatedClass.save();

      // Update all users to remove this class, then add to specified students
      await User.updateMany(
        { classes: classId },
        { $pull: { classes: classId } }
      );
      await User.updateMany(
        { _id: { $in: studentIds } },
        { $addToSet: { classes: classId } }
      );
    }

    const populatedClass = await Class.findById(classId)
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    res.status(200).json({ success: true, data: populatedClass });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete class
// @route   DELETE /api/admin/classes/:id
// @access  Private/Admin
export const deleteClass = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const classId = req.params.id;
    
    // Remove class from users
    await User.updateMany(
      { $or: [{ classes: classId }, { classesTaught: classId }] },
      { $pull: { classes: classId, classesTaught: classId } }
    );

    await Class.findByIdAndDelete(classId);
    res.status(200).json({ success: true, message: 'Class deleted' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Bulk import users
// @route   POST /api/admin/import-users
// @access  Private/Admin
export const importUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'Please upload a file' });
      return;
    }

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    const users = [];
    for (const row of data as any[]) {
      const { name, email, password, role, classIds } = row;
      if (name && email && password && role) {
        const userData: any = { name, email, password, role };
        if (classIds) {
          const ids = classIds.split(',').map((id: string) => id.trim());
          if (role === UserRole.STUDENT) {
            userData.classes = ids;
          } else if (role === UserRole.TEACHER) {
            userData.classesTaught = ids;
          }
        }
        users.push(userData);
      }
    }

    const createdUsers = await User.insertMany(users, { ordered: false });
    res.status(201).json({ success: true, count: createdUsers.length, data: createdUsers });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get prompt templates
// @route   GET /api/admin/prompts
// @access  Private/Admin
export const getPromptTemplates = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { subject, contentType } = req.query;
    let query: any = {};
    if (subject) query.subject = subject;
    if (contentType) query.contentType = contentType;

    const prompts = await PromptTemplate.find(query);
    res.status(200).json({ success: true, data: prompts });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create/Update prompt template
// @route   POST /api/admin/prompts
// @access  Private/Admin
export const createPromptTemplate = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { subject, contentType, template } = req.body;

    const prompt = await PromptTemplate.findOneAndUpdate(
      { subject, contentType },
      { template },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: prompt });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get resource materials
// @route   GET /api/admin/resources
// @access  Private/Admin
export const getResourceMaterials = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { subject } = req.query;
    let query: any = {};
    if (subject) query.subject = subject;

    const resources = await ResourceMaterial.find(query)
      .populate('uploadedBy', 'name email');
    res.status(200).json({ success: true, data: resources });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload resource material
// @route   POST /api/admin/resources
// @access  Private/Admin
export const uploadResourceMaterial = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    console.log('=== Controller: uploadResourceMaterial START ===');
    console.log('Body keys:', Object.keys(req.body || {}));
    console.log('Body:', req.body);
    console.log('File:', req.file ? { 
      name: req.file.originalname, 
      size: req.file.size,
      mimetype: req.file.mimetype,
      filename: req.file.filename,
      fieldname: req.file.fieldname
    } : 'No file');

    const { title, subject, content } = req.body;
    
    if (!title || !subject) {
      console.log('❌ Validation failed: missing title or subject');
      if (!res.headersSent) {
        return res.status(400).json({ message: 'Title and subject are required' });
      }
      return;
    }
    
    let fileUrl = '';

    // Handle file upload if present
    if (req.file) {
      fileUrl = `/api/uploads/${req.file.filename}`;
      console.log('✓ File uploaded successfully:', fileUrl);
    } else if (req.body.fileUrl) {
      // Fallback to URL if no file uploaded
      fileUrl = req.body.fileUrl;
      console.log('Using file URL:', fileUrl);
    }

    console.log('Creating resource in database...');
    const resource = await ResourceMaterial.create({
      title,
      subject,
      content: content || (req.file ? `File uploaded: ${req.file.originalname}` : ''),
      fileUrl: fileUrl || undefined,
      uploadedBy: req.user!._id,
    });

    console.log('✓ Resource created successfully:', resource._id);
    console.log('=== Controller: uploadResourceMaterial END ===');
    
    // Ensure response is sent properly
    if (!res.headersSent) {
      res.status(201).json({ success: true, data: resource });
    } else {
      console.warn('⚠️ Headers already sent, cannot send response');
    }
  } catch (error: any) {
    console.error('❌ Error in uploadResourceMaterial:', error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    if (error.stack) {
      console.error('Error stack:', error.stack);
    }
    
    // Don't send response if headers already sent
    if (res.headersSent) {
      console.warn('⚠️ Headers already sent, cannot send error response');
      return;
    }
    
    res.status(error.status || 500).json({ 
      success: false,
      message: error.message || 'Failed to upload resource material' 
    });
  }
};

// @desc    Update resource material
// @route   PUT /api/admin/resources/:id
// @access  Private/Admin
export const updateResourceMaterial = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, subject, content } = req.body;
    let fileUrl = req.body.fileUrl;

    // Handle file upload if present
    if (req.file) {
      fileUrl = `/api/uploads/${req.file.filename}`;
    }

    const updateData: any = { title, subject, content };
    if (fileUrl !== undefined) {
      updateData.fileUrl = fileUrl;
    }

    const resource = await ResourceMaterial.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!resource) {
      res.status(404).json({ message: 'Resource material not found' });
      return;
    }

    res.status(200).json({ success: true, data: resource });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete resource material
// @route   DELETE /api/admin/resources/:id
// @access  Private/Admin
export const deleteResourceMaterial = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const resource = await ResourceMaterial.findByIdAndDelete(req.params.id);
    if (!resource) {
      res.status(404).json({ message: 'Resource material not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Resource material deleted' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get analytics/reports
// @route   GET /api/admin/analytics
// @access  Private/Admin
export const getAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTeachers = await User.countDocuments({ role: UserRole.TEACHER });
    const totalStudents = await User.countDocuments({ role: UserRole.STUDENT });
    const totalClasses = await Class.countDocuments();
    const totalQuizzes = await Quiz.countDocuments({ published: true });
    const totalAssignments = await Assignment.countDocuments({ published: true });
    const totalFlashcards = await FlashcardSet.countDocuments({ published: true });

    const quizSubmissions = await QuizSubmission.find();
    const avgQuizScore = quizSubmissions.length > 0
      ? quizSubmissions.reduce((sum, sub) => sum + sub.score, 0) / quizSubmissions.length
      : 0;

    const submissionsBySubject = await Quiz.aggregate([
      { $match: { published: true } },
      { $group: { _id: '$class', count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalTeachers,
        totalStudents,
        totalClasses,
        totalQuizzes,
        totalAssignments,
        totalFlashcards,
        avgQuizScore: Math.round(avgQuizScore * 100) / 100,
        submissionsBySubject,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get IB subjects list
// @route   GET /api/admin/subjects
// @access  Private/Admin
export const getSubjects = async (req: AuthRequest, res: Response): Promise<void> => {
  res.status(200).json({ success: true, data: IB_SUBJECTS });
};
