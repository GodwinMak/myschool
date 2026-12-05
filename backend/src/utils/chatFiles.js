// Files sent in chat: what is allowed, checked by extension AND by the first bytes of the file, and
// where it is stored. Files live on disk under UPLOAD_DIR (default backend/uploads/chat); only the
// members of the conversation can download them (see controllers/chat/Chat.js).
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB for photos and documents
const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25 MB for videos
const MAX_BYTES = MAX_VIDEO_BYTES; // the most any upload may be (the per-kind limit is checked in check())
const TYPES = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".gif": "image/gif", ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".doc": "application/msword", ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel", ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint", ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".mp4": "video/mp4", ".mov": "video/quicktime", ".webm": "video/webm",
  ".txt": "text/plain", ".csv": "text/csv", ".zip": "application/zip",
};
const OLE = ["\xd0\xcf\x11\xe0", "latin1"]; // old Office files
const starts = (buf, sig) => buf.length >= sig.length && buf.subarray(0, sig.length).equals(Buffer.from(sig, "latin1"));
const SIGNATURE = {
  ".jpg": (b) => starts(b, "\xff\xd8\xff"), ".jpeg": (b) => starts(b, "\xff\xd8\xff"),
  ".png": (b) => starts(b, "\x89PNG"), ".gif": (b) => starts(b, "GIF8"),
  ".webp": (b) => starts(b, "RIFF") && b.subarray(8, 12).toString("latin1") === "WEBP",
  ".mp4": (b) => b.length > 12 && b.subarray(4, 8).toString("latin1") === "ftyp", ".mov": (b) => b.length > 12 && b.subarray(4, 8).toString("latin1") === "ftyp",
  ".webm": (b) => starts(b, "\x1a\x45\xdf\xa3"),
  ".pdf": (b) => starts(b, "%PDF"),
  ".doc": (b) => starts(b, OLE[0]), ".xls": (b) => starts(b, OLE[0]), ".ppt": (b) => starts(b, OLE[0]),
  ".docx": (b) => starts(b, "PK\x03\x04"), ".xlsx": (b) => starts(b, "PK\x03\x04"), ".pptx": (b) => starts(b, "PK\x03\x04"), ".zip": (b) => starts(b, "PK\x03\x04"),
  ".txt": (b) => !b.subarray(0, 2048).includes(0), ".csv": (b) => !b.subarray(0, 2048).includes(0),
};

const fail = (message, code) => Object.assign(new Error(message), { status: 400, code });
const baseDir = () => path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, "..", "..", "uploads"), "chat");

// the name the person sees: no folders, no control characters, not too long
const cleanName = (raw) => {
  let n = Buffer.from(String(raw || "file"), "latin1").toString("utf8"); // multer hands names over as latin1
  n = path.basename(n.replace(/\\/g, "/")).replace(/[\u0000-\u001f\u007f<>:"|?*]/g, "").trim();
  if (!n || n === "." || n === "..") n = "file";
  if (n.length > 150) { const e = path.extname(n); n = n.slice(0, 150 - e.length) + e; }
  return n;
};

// throws a 400 unless this uploaded file may be sent; returns what to store about it
const check = (file) => {
  if (!file || !file.buffer) throw fail("Choose a file", "NO_FILE");
  if (file.size === 0) throw fail("The file is empty", "EMPTY_FILE");
  const name = cleanName(file.originalname);
  const ext = path.extname(name).toLowerCase();
  if (!TYPES[ext]) throw fail("This kind of file cannot be sent. You can send photos, videos, PDF, Word, Excel, PowerPoint, text, CSV and ZIP files.", "BAD_FILE_TYPE");
  const video = TYPES[ext].startsWith("video/");
  if (file.size > (video ? MAX_VIDEO_BYTES : MAX_FILE_BYTES)) throw fail(video ? "The video is too large (at most 25 MB)" : "The file is too large (at most 10 MB)", "FILE_TOO_LARGE");
  if (!SIGNATURE[ext](file.buffer)) throw fail("The file does not look like a real " + ext.slice(1).toUpperCase() + " file", "BAD_FILE_CONTENT");
  return { name, ext, mime: TYPES[ext], size: file.size };
};

const save = async (schoolId, info, buffer) => {
  const key = `${schoolId}/${crypto.randomUUID()}${info.ext}`;
  const full = path.join(baseDir(), key);
  await fs.promises.mkdir(path.dirname(full), { recursive: true });
  await fs.promises.writeFile(full, buffer, { flag: "wx" });
  return key;
};
// the stored file for a key (null if the key is not one of ours)
const resolve = (key) => {
  const full = path.resolve(baseDir(), String(key || ""));
  return full.startsWith(baseDir() + path.sep) ? full : null;
};
const remove = async (key) => {
  const full = resolve(key);
  if (full) await fs.promises.unlink(full).catch(() => {});
};

module.exports = { MAX_BYTES, MAX_FILE_BYTES, MAX_VIDEO_BYTES, TYPES, check, save, resolve, remove };
