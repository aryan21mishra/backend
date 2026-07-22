import { asyncHandler } from "../utils/AsyncHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { Video } from "../models/video.model";
import mongoose, { isValidObjectId } from "mongoose";

export const getChannelVideos = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;

  if (!isValidObjectId(ownerId)) {
    throw new ApiError(400, "Invalid ID! Please provide the valid ID");
  }
  const channelVideos = await Video.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(ownerId),
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
    {
      $lookup: {
        from: "comments",
        localField: "_id",
        foreignField: "video",
        as: "comments",
      },
    },
    {
      $lookup: {
        from: "likes",
        localField: "_id",
        foreignField: "video",
        as: "likes",
      },
    },
    {
      $addFields: {
        commentCount: {
          $size: "$comments",
        },
        likeCount: {
          $size: "$likes",
        },
      },
    },
    {
      $project: {
        title: 1,
        description: 1,
        thumbnail: 1,
        views: 1,
        commentCount: 1,
        likeCount: 1,
      },
    },
  ]);

  if (channelVideos?.length === 0) {
    return res.status(200).json(new ApiResponse(200, {}, "No video Uploaded"));
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, channelVideos, "Channel videos fetched successfully")
    );
});

export const getChannelStats=asyncHandler(async(req,res)=>{
    
})