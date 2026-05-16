/**
 * components/notifications/NotificationCard.tsx — Single notification item card.
 */

import React from 'react';
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  CircularProgress,
  Tooltip,
  Typography,
} from '@mui/material';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { Notification } from '../../types';
import { formatRelativeTime, formatFullDate, getTypeColor } from '../../utils/notificationUtils';

interface Props {
  notification: Notification;
  onMarkRead: (id: string) => void;
  isMarkingRead: boolean;
}

export default function NotificationCard({
  notification,
  onMarkRead,
  isMarkingRead,
}: Props): React.JSX.Element {
  const { id, type, title, body, isRead, createdAt } = notification;

  return (
    <Card
      elevation={0}
      sx={{
        mb: 1.5,
        opacity: isRead ? 0.72 : 1,
        borderLeft: isRead ? '3px solid transparent' : `3px solid`,
        borderLeftColor: isRead ? 'transparent' : `${type === 'Placement' ? '#6C63FF' : type === 'Result' ? '#00D4AA' : '#FFB74D'}`,
        transition: 'opacity 0.2s ease',
      }}
    >
      <CardActionArea
        onClick={() => !isRead && !isMarkingRead && onMarkRead(id)}
        sx={{ cursor: isRead ? 'default' : 'pointer' }}
        disableRipple={isRead}
      >
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
            {/* Unread dot */}
            <Box sx={{ mt: 0.4, minWidth: 10 }}>
              {!isRead && (
                <FiberManualRecordIcon
                  sx={{ fontSize: 10, color: type === 'Placement' ? '#6C63FF' : type === 'Result' ? '#00D4AA' : '#FFB74D' }}
                />
              )}
            </Box>

            {/* Content */}
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
                <Chip
                  label={type}
                  color={getTypeColor(type)}
                  size="small"
                  variant="outlined"
                  sx={{ height: 20, fontSize: '0.65rem' }}
                />
                <Tooltip title={formatFullDate(createdAt)} placement="top">
                  <Typography variant="caption" sx={{ opacity: 0.45, ml: 'auto', whiteSpace: 'nowrap' }}>
                    {formatRelativeTime(createdAt)}
                  </Typography>
                </Tooltip>
              </Box>

              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: isRead ? 400 : 600,
                  mb: 0.4,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {title}
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  opacity: 0.65,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  lineHeight: 1.5,
                }}
              >
                {body}
              </Typography>
            </Box>

            {/* Marking read spinner */}
            {isMarkingRead && (
              <CircularProgress size={16} sx={{ mt: 0.5, flexShrink: 0 }} />
            )}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
