import { asyncHandler } from "../utils/AsyncHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import mongoose, { isValidObjectId } from "mongoose";
import { User } from "../models/user.models";
import { Subscription } from "../models/subscription.models";

export const toggleSubscription = asyncHandler(async (req, res) => {
  const { channelId } = req.params;
  const subscriberID = req.user._id;

  if (!isValidObjectId(channelId) || !isValidObjectId(subscriberID)) {
    throw new ApiError(400, "Invalid Id's! Please provide the valid id's.");
  }

  const channel = await User.findById(channelId);

  if (!channel) {
    throw new ApiError(400, "Channel Not Found");
  }

  const subscription = await Subscription.findOne({
    subscriber: subscriberID,
    channel: channelId,
  });

  let subscribed = false;
  let message = "Unsubscribed successfully";

  if (!subscription) {
    const createSubscription = await Subscription.create({
      subscriber: subscriberID,
      channel: channelId,
    });

    if (!createSubscription) {
      throw new ApiError(
        400,
        "Something went wrong while subscribing the channel"
      );
    }

    subscribed = true;
    message = "Subscribed Successfully";
  } else {
    const deleteSubscription = await Subscription.deleteOne({
      subscriber: subscriberID,
      channel: channelId,
    });

    if (!deleteSubscription) {
      throw new ApiError(
        400,
        "Something went wrong while unsubscribe the channel"
      );
    }

    subscribed = false;
    message = "Unsubscribed successfully";
  }

  return res.status(200).json(new ApiResponse(200, subscribed, message));
});
export const getUserChannelSubscribers = asyncHandler(async (req, res) => {
  const { channelId } = req.params;

  const subscribers = await Subscription.aggregate([
    {
      $match: {
        channel: new mongoose.Types.ObjectId(channelId),
      },
    },
    {
      $lookup: {
        form: "users",
        localField: "subscriber",
        foreignField: "_id",
        as: "subscribersInfo",
        pipeline: [
          {
            $project: {
              fullname: 1,
              username: 1,
              avatar: 1,
            },
          },
        ],
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, subscribers, "Subscribes Fetched Successfully"));
});

export const getSubscribedChannels = asyncHandler(async (req, res) => {
  const { subscriberId } = req.params;

  if (!isValidObjectId(subscriberId)) {
    throw new ApiError(400, "please provide the valid id");
  }

  const channelList = await Subscription.aggregate([
    {
      $match: {
        subscriber: new mongoose.Types.ObjectId(subscriberId),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "channel",
        foreignField: "_id",
        as: "channelList",
      },
    },
    {
      $project: {
        fullname: 1,
        username: 1,
        avatar: 1,
      },
    },
  ]);

  return res
    .status(200)
    .json(
      new ApiResponse(200, channelList, "Channel list fetched successfully")
    );
});
