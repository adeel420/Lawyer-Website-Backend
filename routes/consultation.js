import { Router } from 'express';
import Consultation from '../models/Consultation.js';
import { sendConsultationNotification, sendClientAcknowledgement } from '../config/email.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const consultation = await Consultation.create(req.body);

    await Promise.allSettled([
      sendConsultationNotification(consultation),
      sendClientAcknowledgement(consultation),
    ]);

    res.status(201).json({
      message: 'Consultation request submitted successfully',
      consultation,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    console.error('Error creating consultation:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { filter, search } = req.query;
    let query = {};

    if (filter === 'unread') query.status = 'unread';
    else if (filter === 'read') query.status = 'read';

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const consultations = await Consultation.find(query).sort({ createdAt: -1 });
    const unreadCount = await Consultation.countDocuments({ status: 'unread' });

    res.json({ consultations, unreadCount });
  } catch (error) {
    console.error('Error fetching consultations:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/:id/read', async (req, res) => {
  try {
    const consultation = await Consultation.findByIdAndUpdate(
      req.params.id,
      { status: 'read' },
      { new: true }
    );

    if (!consultation) {
      return res.status(404).json({ message: 'Consultation not found' });
    }

    res.json({ message: 'Marked as read', consultation });
  } catch (error) {
    console.error('Error marking as read:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const consultation = await Consultation.findByIdAndDelete(req.params.id);

    if (!consultation) {
      return res.status(404).json({ message: 'Consultation not found' });
    }

    res.json({ message: 'Consultation deleted successfully' });
  } catch (error) {
    console.error('Error deleting consultation:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/all', async (req, res) => {
  try {
    await Consultation.deleteMany({});
    res.json({ message: 'All consultations deleted successfully' });
  } catch (error) {
    console.error('Error deleting all consultations:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
