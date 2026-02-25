const billingService = require('./billing.service');

const getBalance = async (req, res, next) => {
  try {
    const balance = await billingService.getBalance(req.user.id);
    res.status(200).json({ success: true, data: { balance } });
  } catch (error) {
    next(error);
  }
};

const purchaseCredits = async (req, res, next) => {
  try {
    if (req.user.role !== 'caller') {
      return res.status(403).json({ success: false, message: 'Only callers can purchase credits' });
    }
    const { amount } = req.body;
    const result = await billingService.purchaseCredits(req.user.id, amount);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getTransactionHistory = async (req, res, next) => {
  try {
    const transactions = await billingService.getTransactionHistory(
      req.user.id,
      req.user.role
    );
    res.status(200).json({ success: true, data: transactions });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBalance, purchaseCredits, getTransactionHistory };