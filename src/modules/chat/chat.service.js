const { v4: uuidv4 } = require('uuid');
const Message = require('./message.model');
const billingService = require('../billing/billing.service');

const getConversationId = (callerId, hostId) => {
  return [callerId, hostId].sort().join('_');
};

const sendMessage = async ({ senderId, receiverId, content, senderRole }) => {
  const messageId = uuidv4();
  const billingEventId = uuidv4();

  const callerId = senderRole === 'caller' ? senderId : receiverId;
  const hostId = senderRole === 'host' ? senderId : receiverId;

  // Deduct billing if caller is sending
  if (senderRole === 'caller') {
    const billing = await billingService.deductForMessage({
      callerId,
      hostId,
      eventId: billingEventId,
    });

    if (billing.insufficientBalance || billing.error) {
      const error = new Error('Insufficient balance to send message');
      error.status = 402;
      throw error;
    }
  }

  const conversationId = getConversationId(callerId, hostId);

  const message = await Message.create({
    messageId,
    conversationId,
    senderId,
    receiverId,
    content,
    billingEventId,
  });

  return message;
};

const getMessages = async (userId1, userId2) => {
  const conversationId = getConversationId(userId1, userId2);
  const messages = await Message.find({ conversationId })
    .sort({ createdAt: 1 });
  return messages;
};

const markAsRead = async (messageId, userId) => {
  await Message.findOneAndUpdate(
    { messageId, receiverId: userId },
    { status: 'read' }
  );
};

module.exports = { sendMessage, getMessages, markAsRead };