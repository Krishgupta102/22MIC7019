/**
 * components/notifications/PriorityNotificationCard.tsx — Priority inbox card.
 *
 * Extends NotificationCard with rank badge and priority score display.
 */

import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Chip,
  Tooltip,
  Typography,
} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { PrioritizedNotification } from '../../types';
import { formatRelativeTime, formatFullDate, getTypeColor } from '../../utils/notificationUtils';

interface Props {
  notification: PrioritizedNotification;
}

const RANK_COLORS: Record<number, string> = {
  1: '#FFD700',
  2: '#C0C0C0',
  3: '#CD7F32',
};

export default function PriorityNotificationCard({ notification }: Props): React.JSX.Element {
  const { rank, type, title, body, createdAt, priorityScore, isRead } = notification;

  return (
    <Card
      elevation={0}
      sx={{
        mb: 1.5,
        borderLeft: '3px solid',
        borderLeftColor: rank <= 3 ? RANK_COLORS[rank] : 'primary.main',
        opacity: isRead ? 0.75 : 1,
        position: 'relative',
        overflow: 'visible',
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          {/* Rank badge */}
          <Box
            sx={{
              minWidth: 36,
              height: 36,
              borderRadius: '50%',
              bgcolor: rank <= 3 ? RANK_COLORS[rank] + '22' : 'rgba(108,99,255,0.15)',
              border: '1.5px solid',
              borderColor: rank <= 3 ? RANK_COLORS[rank] : 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {rank <= 3 ? (
              <EmojiEventsIcon sx={{ fontSize: 16, color: RANK_COLORS[rank] }} />
            ) : (
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main' }}>
                #{rank}
              </Typography>
            )}
          </Box>

          {/* Content */}
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
              <Chip label={type} color={getTypeColor(type)} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.65rem' }} />
              <Tooltip title={`Priority Score: ${priorityScore}`}>
                <Chip
                  label={`Score: ${priorityScore}`}
                  size="small"
                  sx={{ height: 20, fontSize: '0.65rem', bgcolor: 'rgba(108,99,255,0.12)', color: 'primary.light' }}
                />
              </Tooltip>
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
        </Box>
      </CardContent>
    </Card>
  );
}
