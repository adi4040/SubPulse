import * as subscriptionService from "../services/subscriptionService.js";

export const listSubscriptions = async (req, res, next) => {
  try {
    const subscriptions = await subscriptionService.listSubscriptions(req.query);
    res.status(200).json({
      success: true,
      data: subscriptions,
    });
  } catch (err) {
    next(err);
  }
};

export const getSummary = async (req, res, next) => {
  try {
    const summary = await subscriptionService.getSpendSummary();
    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (err) {
    next(err);
  }
};

export const getSubscriptionById = async (req, res, next) => {
  try {
    const subscription = await subscriptionService.getSubscriptionById(
      req.params.id
    );
    res.status(200).json({
      success: true,
      data: subscription,
    });
  } catch (err) {
    next(err);
  }
};

export const createSubscription = async (req, res, next) => {
  try {
    const created = await subscriptionService.createSubscription(
      req.validatedBody
    );
    res.status(201).json({
      success: true,
      data: created,
    });
  } catch (err) {
    next(err);
  }
};

export const updateSubscription = async (req, res, next) => {
  try {
    const updated = await subscriptionService.updateSubscription(
      req.params.id,
      req.validatedBody
    );
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const renewSubscription = async (req, res, next) => {
  try {
    const renewed = await subscriptionService.renewSubscription(req.params.id);
    res.status(200).json({
      success: true,
      data: renewed,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteSubscription = async (req, res, next) => {
  try {
    const result = await subscriptionService.deleteSubscription(req.params.id);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};
