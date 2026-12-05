const moduleErrorHandler = () => (err, req, res, next) => {
  if (!req.moduleKey) {
    return next(err);
  }

  console.error(`Module error (${req.moduleKey}):`, err);
  return res.status(503).json({
    message: "Module temporarily unavailable",
    module: req.moduleKey,
    error: err.message
  });
};

module.exports = moduleErrorHandler;
