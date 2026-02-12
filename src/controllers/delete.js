import ChatRoomModel from '../model/chatRoom.js';
import ChatMessageModel from '../model/chatMessage.js';

export default {
  deleteRoomById: async (req, res) => {
    try {
      const { roomId } = req.params;

      const room = await ChatRoomModel.deleteOne({ _id: roomId });
      const messages = await ChatMessageModel.deleteMany({
        chatRoomId: roomId,
      });

      if (room.deletedCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Room not found',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Room and all messages deleted successfully',
        deletedRoomsCount: room.deletedCount,
        deletedMessagesCount: messages.deletedCount,
      });
    } catch (error) {
      console.log('DELETE ROOM ERROR ', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  },

  deleteMessageById: async (req, res) => {
    try {
      const { messageId } = req.params;

      const message = await ChatMessageModel.deleteOne({ _id: messageId });

      if (message.deletedCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Message not found',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Message deleted successfully',
        deletedMessagesCount: message.deletedCount,
      });
    } catch (error) {
      console.log('DELETE MESSAGE ERROR ', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  },
};
