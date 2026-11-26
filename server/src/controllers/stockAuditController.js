const stockAuditService = require("../services/stockAuditService");
const logAction = require("../utils/auditLogger"); // Đảm bảo đường dẫn khớp với tên file helper của bạn

// [GET] /api/stock-audits - Lấy danh sách phiếu kiểm kê
const getStockAudits = async (req, res, next) => {
  try {
    const audits = await stockAuditService.getAllStockAudits();
    res.json(audits);
  } catch (error) {
    next(error);
  }
};

// [POST] /api/stock-audits - Tạo phiếu kiểm kê & Cập nhật tồn kho thực tế
const createStockAudit = async (req, res, next) => {
  try {
    const newAudit = await stockAuditService.createStockAuditWithTransaction(
      req.body,
      req.user.id,
      req.ip,
    );

    const itemCount = req.body.items?.length || newAudit.items?.length || 0;
    await logAction({
      userId: req.user.id,
      action: "AUDIT",
      module: "INVENTORY",
      description: `Lập phiếu kiểm kê ${newAudit.auditCode} (${itemCount} lô hàng) và cân bằng tồn kho thực tế`,
      req,
    });

    res.status(201).json({
      message: `Đã lưu phiếu kiểm kê ${newAudit.auditCode} và cân bằng lại số lượng tồn kho thành công!`,
      audit: newAudit,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStockAudits,
  createStockAudit,
};
