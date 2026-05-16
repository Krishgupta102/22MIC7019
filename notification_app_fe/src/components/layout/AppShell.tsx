/**
 * components/layout/AppShell.tsx — Main layout wrapper with sidebar + topbar.
 */

import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Badge,
  Divider,
  useTheme,
  useMediaQuery,
  Tooltip,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';
import StarIcon from '@mui/icons-material/Star';
import CampaignIcon from '@mui/icons-material/Campaign';
import CloseIcon from '@mui/icons-material/Close';
import { useNotifications } from '../../context/NotificationContext';

const DRAWER_WIDTH = 240;

const navItems = [
  { label: 'All Notifications', path: '/', icon: <NotificationsIcon /> },
  { label: 'Priority Inbox', path: '/priority', icon: <StarIcon /> },
];

export default function AppShell(): React.JSX.Element {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { state } = useNotifications();

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Brand */}
      <Box sx={{ px: 3, py: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <CampaignIcon sx={{ color: 'primary.main', fontSize: 28 }} />
        <Box>
          <Typography variant="h6" sx={{ lineHeight: 1.1, fontSize: '1rem' }}>
            CampusNotify
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.45 }}>
            Notification Platform
          </Typography>
        </Box>
      </Box>

      <Divider />

      <List sx={{ px: 1.5, pt: 1.5, flexGrow: 1 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            component={NavLink}
            to={item.path}
            end
            onClick={() => isMobile && setDrawerOpen(false)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              '&.active': {
                bgcolor: 'primary.main',
                '& .MuiListItemIcon-root': { color: '#fff' },
                '& .MuiListItemText-primary': { color: '#fff', fontWeight: 700 },
              },
              '&:not(.active):hover': { bgcolor: 'rgba(108,99,255,0.08)' },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary' }}>
              {item.label === 'All Notifications'
                ? <Badge badgeContent={state.unreadCount} color="error" max={99}>{item.icon}</Badge>
                : item.icon}
            </ListItemIcon>
            <ListItemText primary={item.label} sx={{ '& .MuiListItemText-primary': { fontSize: '0.875rem' } }} />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ px: 2, py: 2 }}>
        <Typography variant="caption" sx={{ opacity: 0.3 }}>
          Campus Hiring Platform v1.0
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Sidebar — permanent on desktop, temporary on mobile */}
      {isMobile ? (
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      {/* Main content area */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Top bar */}
        <AppBar
          position="sticky"
          elevation={0}
          sx={{ bgcolor: 'background.paper', color: 'text.primary' }}
        >
          <Toolbar sx={{ gap: 1 }}>
            {isMobile && (
              <IconButton edge="start" onClick={() => setDrawerOpen(true)} color="inherit">
                {drawerOpen ? <CloseIcon /> : <MenuIcon />}
              </IconButton>
            )}

            <Box sx={{ flexGrow: 1 }} />

            <Tooltip title="Unread notifications">
              <Badge badgeContent={state.unreadCount} color="error" max={99}>
                <NotificationsIcon sx={{ color: 'text.secondary' }} />
              </Badge>
            </Tooltip>
          </Toolbar>
        </AppBar>

        {/* Page content */}
        <Box component="main" sx={{ flexGrow: 1, overflow: 'auto', p: { xs: 2, md: 3 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
