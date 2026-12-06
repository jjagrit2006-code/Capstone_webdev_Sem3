const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { isValidObjectId } = require('../utils/validators');

const getNotifications = asyncHandler(async (req, res) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50),
    Notification.countDocuments({ userId: req.user._id, readAt: null }),
  ]);

  res.status(200).json({
    success: true,
    notifications,
    unreadCount,
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid notification ID.', 400);
  }

  const notification = await Notification.findById(id);
  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  if (!notification.userId.equals(req.user._id)) {
    throw new AppError('You do not have permission to modify this notification.', 403);
  }

  if (!notification.readAt) {
    notification.readAt = new Date();
    await notification.save();
  }

  res.status(200).json({
    success: true,
    notification,
  });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { userId: req.user._id, readAt: null },
    { $set: { readAt: new Date() } }
  );

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read.',
  });
});

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
};
