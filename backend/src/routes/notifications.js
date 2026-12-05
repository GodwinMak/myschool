const express = require("express");
const c = require("../controllers/Notifications");

const notifications = express.Router();
notifications.get("/", c.list);
notifications.get("/unread-count", c.unread);
notifications.post("/read", c.markRead);

const announcements = express.Router();
announcements.get("/", c.listAnnouncements);
announcements.get("/recipients", c.recipients);
announcements.post("/", c.createAnnouncement);
announcements.delete("/:id", c.removeAnnouncement);

module.exports = { notifications, announcements };
