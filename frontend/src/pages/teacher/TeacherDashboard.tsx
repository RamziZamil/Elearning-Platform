import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Container,
  Button,
} from '@mui/material';
import {
  Dashboard,
  Class,
  Quiz,
  Assignment,
  School,
  Logout,
} from '@mui/icons-material';
import { AppDispatch, RootState } from '../../store';
import { logout } from '../../store/slices/authSlice';
import ClassesView from './ClassesView';
import QuizManagement from './QuizManagement';
import AssignmentManagement from './AssignmentManagement';
import FlashcardManagement from './FlashcardManagement';

const drawerWidth = 240;

const TeacherDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedView, setSelectedView] = useState('classes');

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const menuItems = [
    { text: 'My Classes', view: 'classes', icon: <Class /> },
    { text: 'Quizzes', view: 'quizzes', icon: <Quiz /> },
    { text: 'Assignments', view: 'assignments', icon: <Assignment /> },
    { text: 'Flashcards', view: 'flashcards', icon: <School /> },
  ];

  const renderContent = () => {
    switch (selectedView) {
      case 'classes':
        return <ClassesView />;
      case 'quizzes':
        return <QuizManagement />;
      case 'assignments':
        return <AssignmentManagement />;
      case 'flashcards':
        return <FlashcardManagement />;
      default:
        return <ClassesView />;
    }
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <Toolbar>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Teacher Dashboard
          </Typography>
          <Typography variant="body2" sx={{ mr: 2 }}>
            {user?.name}
          </Typography>
          <Button color="inherit" onClick={handleLogout} startIcon={<Logout />}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.view} disablePadding>
                <ListItemButton
                  selected={selectedView === item.view}
                  onClick={() => setSelectedView(item.view)}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        <Container maxWidth="xl">{renderContent()}</Container>
      </Box>
    </Box>
  );
};

export default TeacherDashboard;
