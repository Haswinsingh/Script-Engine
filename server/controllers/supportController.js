import { SupportTicket } from '../models/SupportTicket.js';
import { getDBStatus, memoryStore } from '../config/db.js';

// POST /api/support
export const submitTicket = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;
    const { subject, category, message } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required' });
    }

    if (getDBStatus()) {
      const ticket = await SupportTicket.create({
        userId,
        subject,
        category: category || 'General',
        message,
        status: 'Open'
      });
      return res.status(201).json({ message: 'Support ticket submitted successfully', ticket });
    } else {
      const ticket = {
        _id: 'tkt_' + Date.now(),
        userId: userId.toString(),
        subject,
        category: category || 'General',
        message,
        status: 'Open',
        createdAt: new Date()
      };
      memoryStore.supportTickets.push(ticket);
      return res.status(201).json({ message: 'Support ticket submitted successfully', ticket });
    }
  } catch (error) {
    next(error);
  }
};
