const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { getUserIdFromRequest } = require('../middleware/auth');

/**
 * GET /notifications - Fetch all notifications for the logged-in farmer
 * Query params: category, filter (all/read/unread)
 */
router.get('/', async (req, res) => {
  try {
    const farmerId = req.userId || req.user?._id;
    if (!farmerId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { category, filter = 'all' } = req.query;
    let query = { farmerId };

    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Filter by read status
    if (filter === 'unread') {
      query.isRead = false;
    } else if (filter === 'read') {
      query.isRead = true;
    }

    const notifications = await Notification.find(query)
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({ ...query, isRead: false });

    res.status(200).json({
      success: true,
      data: notifications,
      unreadCount,
    });
  } catch (error) {
    console.error('[Notifications] Error fetching:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
});

/**
 * POST /notifications - Create a new notification (Admin/System only)
 */
router.post('/', async (req, res) => {
  try {
    const { farmerId, title, description, category, priority, icon, type, relatedCropId, relatedCropName, location } = req.body;

    if (!farmerId || !title || !description) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const notification = new Notification({
      farmerId,
      title,
      description,
      category,
      priority,
      icon,
      type,
      relatedCropId,
      relatedCropName,
      location,
    });

    await notification.save();

    res.status(201).json({
      success: true,
      data: notification,
      message: 'Notification created',
    });
  } catch (error) {
    console.error('[Notifications] Error creating:', error);
    res.status(500).json({ success: false, message: 'Failed to create notification' });
  }
});

/**
 * PUT /notifications/:id/read - Mark notification as read
 */
router.put('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    const farmerId = req.userId || req.user?._id;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, farmerId },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    res.status(200).json({
      success: true,
      data: notification,
      message: 'Notification marked as read',
    });
  } catch (error) {
    console.error('[Notifications] Error updating:', error);
    res.status(500).json({ success: false, message: 'Failed to update notification' });
  }
});

/**
 * PUT /notifications/mark-all-read - Mark all notifications as read
 */
router.put('/mark-all-read', async (req, res) => {
  try {
    const farmerId = req.userId || req.user?._id;

    await Notification.updateMany(
      { farmerId, isRead: false },
      { isRead: true }
    );

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    console.error('[Notifications] Error marking all as read:', error);
    res.status(500).json({ success: false, message: 'Failed to update notifications' });
  }
});

/**
 * PUT /notifications/:id/pin - Toggle pin status
 */
router.put('/:id/pin', async (req, res) => {
  try {
    const { id } = req.params;
    const farmerId = req.userId || req.user?._id;

    const notification = await Notification.findOne({ _id: id, farmerId });
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    notification.isPinned = !notification.isPinned;
    await notification.save();

    res.status(200).json({
      success: true,
      data: notification,
      message: 'Pin status updated',
    });
  } catch (error) {
    console.error('[Notifications] Error pinning:', error);
    res.status(500).json({ success: false, message: 'Failed to update notification' });
  }
});

/**
 * DELETE /notifications/:id - Delete a notification
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const farmerId = req.userId || req.user?._id;

    const notification = await Notification.findOneAndDelete({ _id: id, farmerId });

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Notification deleted',
    });
  } catch (error) {
    console.error('[Notifications] Error deleting:', error);
    res.status(500).json({ success: false, message: 'Failed to delete notification' });
  }
});

/**
 * DELETE /notifications - Delete all notifications for current user
 */
router.delete('/', async (req, res) => {
  try {
    const farmerId = req.userId || req.user?._id;

    await Notification.deleteMany({ farmerId });

    res.status(200).json({
      success: true,
      message: 'All notifications deleted',
    });
  } catch (error) {
    console.error('[Notifications] Error deleting all:', error);
    res.status(500).json({ success: false, message: 'Failed to delete notifications' });
  }
});

module.exports = router;
