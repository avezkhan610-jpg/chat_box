import makeValidation from "@withvoid/make-validation";
import ChatRoomModel, { CHAT_ROOM_TYPES } from "../model/chatRoom.js";
import ChatMessageModel from "../model/chatMessage.js";
import UserModel from "../model/user.js";

export default {
  initiate: async (req, res) => {
    try {
      const validation = makeValidation(types => ({
        payload: req.body,
        checks: {
          userIds: {
            type: types.array,
            options: { unique: true, empty: false, stringOnly: true },
          },
          type: { type: types.enum, options: { enum: CHAT_ROOM_TYPES } },
        },
      }));

      if (!validation.success) return res.status(400).json(validation);

      const { userIds, type } = req.body;
      const chatInitiator = req.userId;

      const chatRoom = await ChatRoomModel.initiateChat(
        [...userIds, chatInitiator],
        type,
        chatInitiator
      );

      return res.status(200).json({ success: true, chatRoom });
    } catch (error) {
      return res.status(500).json({ success: false, error });
    }
  },

  postMessage: async (req, res) => {
    try {
      const { roomId } = req.params;

      const validation = makeValidation(types => ({
        payload: req.body,
        checks: {
          messageText: { type: types.string },
        },
      }));

      if (!validation.success) return res.status(400).json(validation);

      const post = await ChatMessageModel.createPostInChatRoom(
        roomId,
        { messageText: req.body.messageText },
        req.userId
      );

      global.io.sockets.in(roomId).emit("new message", { message: post });

      return res.status(200).json({ success: true, post });
    } catch (error) {
      return res.status(500).json({ success: false, error });
    }
  },

  getRecentConversation: async (req, res) => {
    try {
      const options = {
        page: parseInt(req.query.page) || 0,
        limit: parseInt(req.query.limit) || 10,
      };

      const rooms = await ChatRoomModel.getChatRoomsByUserId(req.userId);
      const roomIds = rooms.map(r => r._id);

      const conversation = await ChatMessageModel.getRecentConversation(
        roomIds,
        options,
        req.userId
      );

      return res.status(200).json({ success: true, conversation });
    } catch (error) {
      return res.status(500).json({ success: false, error });
    }
  },

  getConversationByRoomId: async (req, res) => {
    try {
      const { roomId } = req.params;
      const room = await ChatRoomModel.getChatRoomByRoomId(roomId);

      if (!room) {
        return res.status(400).json({
          success: false,
          message: "No room exists for this id",
        });
      }

      const users = await UserModel.getUserByIds(room.userIds);

      const options = {
        page: parseInt(req.query.page) || 0,
        limit: parseInt(req.query.limit) || 10,
      };

      const conversation = await ChatMessageModel.getConversationByRoomId(
        roomId,
        options
      );

      return res.status(200).json({ success: true, conversation, users });
    } catch (error) {
      return res.status(500).json({ success: false, error });
    }
  },

  markConversationReadByRoomId: async (req, res) => {
    try {
      const { roomId } = req.params;
      const room = await ChatRoomModel.getChatRoomByRoomId(roomId);

      if (!room) {
        return res.status(400).json({
          success: false,
          message: "No room exists for this id",
        });
      }

      const result = await ChatMessageModel.markMessageRead(
        roomId,
        req.userId
      );

      return res.status(200).json({ success: true, data: result });
    } catch (error) {
      return res.status(500).json({ success: false, error });
    }
  },
};
