export const AppEvents = {
  MessageCreated: "message.created",
  MessageUpdated: "message.updated",
  MessageDeleted: "message.deleted",
  ConversationUpdated: "conversation.updated",
  MembersChanged: "conversation.members.changed",
  FriendRequested: "friend.requested",
  FriendResponded: "friend.responded",
  FriendDeleted: "friend.deleted",
  OnlineFriends: "online.friends",
  PresenceReady: "online.ready",
  PresenceChanged: "online.status",
  Typing: "typing",
} as const
