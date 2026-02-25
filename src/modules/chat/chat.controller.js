const chatService = require('./chat.service');

const sendMessage = async (req, res, next) => {
  try {
    const { receiverId, content } = req.body;
    if (!receiverId || !content) {
      return res.status(400).json({ success: false, message: 'receiverId and content required' });
    }

    const message = await chatService.sendMessage({
      senderId: req.user.id,
      receiverId,
      content,
      senderRole: req.user.role,
    });

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const messages = await chatService.getMessages(req.user.id, userId);
    res.status(200).json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const { messageId } = req.params;
    await chatService.markAsRead(messageId, req.user.id);
    res.status(200).json({ success: true, message: 'Message marked as read' });
  } catch (error) {
    next(error);
  }
};

module.exports = { sendMessage, getMessages, markAsRead };