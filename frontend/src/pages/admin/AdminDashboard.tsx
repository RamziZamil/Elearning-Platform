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
  Divider,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Container,
  Button,
} from '@mui/material';
import {
  Dashboard,
  People,
  Class,
  Settings,
  Assessment,
  Logout,
} from '@mui/icons-material';
import { AppDispatch, RootState } from '../../store';
import { logout } from '../../store/slices/authSlice';
import UsersManagement from './UsersManagement';
import ClassesManagement from './ClassesManagement';
import PromptTemplates from './PromptTemplates';
import Analytics from './Analytics';
import ResourceMaterials from './ResourceMaterials';

const drawerWidth = 240;

const AdminDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [selectedView, setSelectedView] = useState('users');

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const menuItems = [
    { text: 'Users', view: 'users', icon: <People /> },
    { text: 'Classes', view: 'classes', icon: <Class /> },
    { text: 'Resource Materials', view: 'resources', icon: <Class /> },
    { text: 'Prompt Templates', view: 'prompts', icon: <Settings /> },
    { text: 'Analytics', view: 'analytics', icon: <Assessment /> },
  ];

  const renderContent = () => {
    switch (selectedView) {
      case 'users':
        return <UsersManagement />;
      case 'classes':
        return <ClassesManagement />;
      case 'resources':
        return <ResourceMaterials />;
      case 'prompts':
        return <PromptTemplates />;
      case 'analytics':
        return <Analytics />;
      default:
        return <UsersManagement />;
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
            Admin Dashboard
          </Typography>
          <Typography variant="body2" sx={{ mr: 2 }}>
            {user?.name || 'Admin'}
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

export default AdminDashboard;
