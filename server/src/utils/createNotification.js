
const Notification = require("../models/Notification.js");

const createNotification = async ({
  recipient,
  title,
  message,
  type = "GENERAL",
  link = "",
}) => {
  try {
    if (!recipient || !title || !message) {
      return null;
    }

    const notification = await Notification.create({
      recipient,
      title,
      message,
      type,
      link,
    });

    return notification;
  } catch (error) {
    // A notification failure should not break the main HR operation.
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

module.exports = createNotification;
