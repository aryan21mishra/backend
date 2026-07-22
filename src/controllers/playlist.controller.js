import { asyncHandler } from "../utils/AsyncHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { Playlist } from "../models/playlist.models";
import { Video } from "../models/video.model";
import { isValidObjectId } from "mongoose";

export const createPlaylist = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const ownerId = req.user._id;

  if (!name || !description) {
    throw new ApiError(400, "Please Provide the all Fields");
  }

  const playlist = await Playlist.create({
    name,
    description,
    owner: ownerId,
  });

  if (!playlist) {
    throw new ApiError("Playlist does not create due to some reasons");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, playlist, "Playlist Created successfully"));
});

export const getUserPlaylists = asyncHandler(async (req, res) => {
  const { ownerID } = req.params;

  const userPlaylists = await Playlist.find({ owner: ownerID });

  if (!userPlaylists || !userPlaylists.length === 0) {
    return res
      .status(200)
      .json(new ApiResponse(200, {}, "Do not have Playlist"));
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, userPlaylists, "User Playlist fetched Successfully")
    );
});

export const getPlaylistById = asyncHandler(async (req, res) => {
  const playlistId = req.params;

  const playlist = await Playlist.aggregate([
    {
      $match: {
        _id: playlistId,
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "videos",
        pipeline: [
          {
            $lookup: {
              from: "users",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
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
});

export const addVideoToPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.body;

  if (!playlistId || !videoId) {
    throw new ApiError(400, "Please provide the all fields");
  }

  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiError(404, "Video Not Found");
  }

  await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $addToSet: { video: videoId },
    },
    { new: true }
  );

  return res.status(200).status(200, {}, "Video Added successfully");
});

export const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
  const { playlistId, videoId } = req.body;
  if (!playlistId || !videoId) {
    throw new ApiError(400, "Please provide the all fields");
  }

  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $pull: {
        video: video,
      },
    },
    { new: true }
  );

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Video remove successfully from playlist"));
});

export const deletePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;

  if (!isValidObjectId(playlistId)) {
    throw new ApiError(400, "Invalid Id! Please provide the valid ID");
  }

  await Playlist.findByIdAndDelete(playlistId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "playlist deleted successfully"));
});

export const updatePlaylist = asyncHandler(async (req, res) => {
  const { playlistId } = req.params;
  const { name, description } = req.body;

  const updatedPlaylist = await Playlist.findByIdAndUpdate(
    playlistId,
    {
      $set: {
        name: name,
        description: description,
      },
    },
    { new: true }
  );

  return res
    .status(200)
    .json(
      new ApiResponse(200, updatedPlaylist, "Playlist updated Successfully")
    );
});
