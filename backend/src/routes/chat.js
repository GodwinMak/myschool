const router = require("express").Router();
const { enforceTenant } = require("../middleware/tenant");
const c = require("../controllers/chat/Chat");
const multer = require("multer");
const files = require("../utils/chatFiles");

// one file per message, kept in memory until it has been checked (see utils/chatFiles.js)
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: files.MAX_BYTES, files: 1, fields: 6 } }).single("file");
const withFile = (req, res, next) =>
  upload(req, res, (err) => {
    if (!err) return next();
    const tooBig = err.code === "LIMIT_FILE_SIZE";
    res.status(400).json({ code: tooBig ? "FILE_TOO_LARGE" : "BAD_UPLOAD", message: tooBig ? "The file is too large (at most 25 MB for videos, 10 MB for other files)" : "The file could not be uploaded" });
  });

router.use(enforceTenant);
router.post("/push-token", c.savePushToken);
router.delete("/push-token", c.removePushToken);
router.get("/contacts", c.contacts);
router.get("/conversations", c.list);
router.post("/conversations/direct", c.direct);
router.post("/conversations/group", c.group);
router.get("/conversations/:id", c.get);
router.delete("/conversations/:id", c.remove);
router.get("/conversations/:id/messages", c.messages);
router.post("/conversations/:id/messages", withFile, c.send);
router.get("/messages/:id/file", c.file);
router.delete("/messages/:id", c.removeMessage);
router.post("/conversations/:id/read", c.read);
router.post("/conversations/:id/members", c.addMembers);
router.delete("/conversations/:id/members/:userId", c.removeMember);

module.exports = router;
