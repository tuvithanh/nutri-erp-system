const orderService = require("../services/orderService");
const logAction = require("../utils/auditLogger"); // Đảm bảo đường dẫn khớp với tên file helper của bạn

const createOrder = async (req, res, next) => {
  try {
    const newOrder = await orderService.createOrderWithFEFO(
      req.body,
      req.user.id,
    );

    await logAction({
      userId: req.user.id,
      action: "EXPORT",
      module: "INVENTORY",
      description: `Tạo đơn bán hàng ${newOrder.orderCode} và tự động xuất kho theo nguyên tắc FEFO`,
      req,
    });

    res.status(201).json({
      message: `Tạo đơn hàng ${newOrder.orderCode} thành công! Đã cấn trừ tồn kho FEFO.`,
      order: newOrder,
    });
  } catch (error) {
    next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getOrdersByRole(req.user);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await orderService.updateOrderStatusWithRollback(
      req.params.id,
      req.body.status,
    );

    const isCancelled = ["CANCELLED", "Hủy", "Đã hủy"].includes(
      req.body.status,
    );
    await logAction({
      userId: req.user.id,
      action: "UPDATE",
      module: "INVENTORY",
      description: isCancelled
        ? `Hủy đơn hàng ${order.orderCode} và hoàn trả tồn kho về đúng lô FEFO`
        : `Cập nhật trạng thái đơn hàng ${order.orderCode} sang "${req.body.status}"`,
      req,
    });

    res.json({
      message: `Đã cập nhật đơn hàng ${order.orderCode} sang trạng thái "${req.body.status}"`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getOrders,
  updateOrderStatus,
};
