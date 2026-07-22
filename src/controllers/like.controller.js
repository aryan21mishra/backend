import { asyncHandler } from "../utils/AsyncHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { Video } from "../models/video.model";
import mongoose, { isValidObjectId } from "mongoose";
import { Like } from "../models/like.models";
import { Tweet } from "../models/tweet.models";

export const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const ownerId = req.user._id;

  if (!isValidObjectId(videoId) || !isValidObjectId(ownerId)) {
    throw new ApiError(400, "Please provide a valid Id");
  }

  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiError(404, "video not found");
  }

  const likeExist = await Like.findOne({ likedBy: ownerId });

  if (likeExist) {
    if (!likeExist.video) {
      await Like.findByIdAndUpdate(
        likeExist._id,
        {
          $set: {
            video: videoId,
          },
        },
        { new: true }
      );
    } else {
      await Like.findByIdAndUpdate(
        likeExist._id,
        {
          $unset: {
            video: "",
          },
        },
        { new: true }
      );
    }
    await likeExist.save();
  } else {
    await Like.create({
      video: videoId,
      likedBy: ownerId,
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Video Toggle Like Successfully"));
});

export const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const ownerId = req.user._id;

  if (!isValidObjectId(commentId) || !isValidObjectId(ownerId)) {
    throw new ApiError(400, "Please provide a valid Id");
  }

  const comment = await Comment.findById(commentId);

  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }

  const likeExist = await Like.findOne({ likedBy: ownerId });

  if (likeExist) {
    if (!likeExist.comment) {
      await Like.findByIdAndUpdate(
        likeExist._id,
        {
          $set: {
            comment: commentId,
          },
        },
        { new: true }
      );
    } else {
      await Like.findByIdAndUpdate(likeExist._id, {
        $unset: {
          comment: "",
        },
      });
    }
  } else {
    await Like.create({
      comment: commentId,
      likedBy: ownerId,
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Comment Toggle Like Successfully"));
});

export const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  const ownerId = req.user._id;

  if (!isValidObjectId(tweetId) || !isValidObjectId(ownerId)) {
    throw new ApiError(400, "Please provide a valid Id");
  }

  const tweet = await Tweet.findById(tweetId);

  if (!tweet) {
    throw new ApiError(404, "Tweet not found");
  }

  const likeExist = await Like.findOne({ likedBy: ownerId });

  if (likeExist) {
    if (!likeExist.tweet) {
      await Like.findByIdAndUpdate(
        likeExist._id,
        {
          $set: {
            tweet: tweetId,
          },
        },
        { new: true }
      );
    } else {
      await Like.findByIdAndUpdate(likeExist._id, {
        $unset: {
          tweet: "",
        },
      });
    }
  } else {
    await Like.create({
      tweet: tweetId,
      likedBy: ownerId,
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Tweet Toggle Like Successfully"));
});

export const getLikedVideos = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;

  const LikedVideos = await Like.aggregate([
    {
      $match: {
        likedBy: new mongoose.Types.ObjectId(ownerId),
        video: true,
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "likedVideo",
        pipeline: [
          {
            $lookup: {
              from: "users",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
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
          {
            $addFields: {
              owner: {
                $first: "$owner",
              },
            },
          },
        ],
      },
    },
  ]);
  
  return res
    .status(200)
    .json(
      new ApiResponse(200, LikedVideos, "Liked videos fetched Successfully")
    );
});
