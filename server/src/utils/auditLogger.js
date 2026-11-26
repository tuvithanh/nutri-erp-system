const AuditLog = require("../models/AuditLog");

const logAction = async ({ userId, action, module, description, req }) => {
  try {
    if (!userId) return;
    const rawIp =
      req?.headers["x-forwarded-for"] ||
      req?.socket?.remoteAddress ||
      "127.0.0.1";
    const ipAddress =
      rawIp === "::1" ? "127.0.0.1" : rawIp.replace("::ffff:", "");

    await AuditLog.create({
      user: userId,
      action,
      module,
      description,
      ipAddress,
    });
  } catch (err) {
    console.error("Lỗi ghi nhận Audit Log:", err.message);
  }
};

module.exports = logAction;
