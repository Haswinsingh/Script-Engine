import { Notification } from '../models/Notification.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// GET /api/notifications
export const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    if (getDBStatus()) {
      const notifications = await Notification.find({ userId }).sort({ createdAt: -1 });
      return res.json({ notifications });
    } else {
      let notifications = memoryStore.notifications.filter((n) => n.userId.toString() === userId.toString());
      if (notifications.length === 0) {
        // Seed default notification for new user
        notifications = [
          {
            _id: 'notif_1',
            userId: userId.toString(),
            title: 'Welcome to Script Engine',
            message: 'Your AI Screenplay & Film Development Studio is ready.',
            type: 'info',
            isRead: false,
            createdAt: new Date()
          }
        ];
        memoryStore.notifications.push(...notifications);
      }
      return res.json({ notifications });
    }
  } catch (error) {
    next(error);
  }
};

// PUT /api/notifications/:id/read
export const markRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (getDBStatus()) {
      await Notification.findByIdAndUpdate(id, { isRead: true });
    } else {
      const notif = memoryStore.notifications.find((n) => n._id.toString() === id.toString());
      if (notif) notif.isRead = true;
    }
    return res.json({ message: 'Notification marked as read' });
  } catch (error) {
    next(error);
  }
};

// PUT /api/notifications/read-all
export const markAllRead = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    if (getDBStatus()) {
      await Notification.updateMany({ userId }, { isRead: true });
    } else {
      memoryStore.notifications.forEach((n) => {
        if (n.userId.toString() === userId.toString()) n.isRead = true;
      });
    }
    return res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};
