import { asyncHandler } from "../utils/AsyncHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { Tweet } from "../models/tweet.models";
import { User } from "../models/user.models";

export const createTweet = asyncHandler(async (req, res) => {
  const { content, userId } = req.body;
  if (!content || !userId) {
    throw new ApiError(400, "All fields are required");
  }

  const tweet = Tweet.create({
    content,
    owner: userId,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, tweet, "Tweet Uploaded Successfully"));
});

export const getUserTweet = asyncHandler(async (req, res) => {
  const username = req.body;

  const userTweet = User.aggregate([
    {
      $match: {
        username: username,
      },
    },
    {
      $lookup: {
        from: "tweets",
        localField: "_id",
        foreignField: "owner",
        as: "tweets",
      },
    },
    {
      $unwind: "$tweets",
    },
    {
      $sort: {
        "tweets.createdAt": 1,
      },
    },
    {
      $group: {
        _id: "$_id",
        username: "$username",
        fullname: "$fullname",
        avatar: "$avatar",
        tweets: { $push: "$tweets" },
      },
    },
    {
      $project: {
        username: 1,
        fullname: 1,
        avatar: 1,
        tweets: 1,
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, userTweet, "User Tweet Fetched Successfully"));
});

export const updateTweet = asyncHandler(async (req, res) => {
  const { content, contentId } = req.body;
  if (!content || contentId) {
    throw new ApiError(400, "All field are required ");
  }
  const updatedTweet = await Tweet.findByIdAndUpdate(
    contentId,
    {
      $set: {
        content,
      },
    },
    { new: true }
  );

  return res.status(200).json(200, updatedTweet, "Tweet Updated Successfully");
});

export const deleteTweet = asyncHandler(async (req, res) => {
  const tweetId = req.body;
  if (!tweetId) {
    throw new ApiError(400, "Tweet are required");
  }

  await Tweet.findByIdAndDelete(tweetId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Tweet Deleted Successfully"));
});
