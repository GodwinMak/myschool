const MODULES = [
  { key: "registration", label: "Registration" },
  { key: "results", label: "Results" },
  { key: "events", label: "Events" },
  { key: "finance", label: "Finance" },
  { key: "assignment", label: "Assignment" },
  { key: "chat", label: "Chat" }
];

const MODULE_KEYS = MODULES.map((module) => module.key);

module.exports = {
  MODULES,
  MODULE_KEYS
};
