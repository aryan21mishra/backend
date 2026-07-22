import { asyncHandler } from "../utils/AsyncHandler";
import { User } from "../models/user.models";
import { Video } from "../models/video.model";
import { ApiError } from "../utils/ApiError";
import { deleteOnCloudinary, uploadOnCloudinary } from "../utils/Cloudinary";
import { ApiResponse } from "../utils/ApiResponse";

export const publishAVideo = asyncHandler(async (req, res) => {
  console.log(req.body);

  const { title, description, isPublished, owner } = req.body;

  if (
    [title, description, views, isPublished, owner].some(
      (field) => field?.trim() === ""
    )
  ) {
    throw new ApiError(400, "All fields are required");
  }
  const videoFileLocalPath = req.files?.videoFile[0]?.path;
  const thumbnailLocalPath = req.files?.thumbnail[0]?.path;

  if (videoFileLocalPath) {
    throw new ApiError(400, "Video file is required");
  }
  if (thumbnailLocalPath) {
    throw new ApiError(400, "Thumbnail file is required");
  }

  const videoFile = await uploadOnCloudinary(videoFileLocalPath);
  const thumbnail = await uploadOnCloudinary(thumbnailLocalPath);

  const video = await Video.create({
    title,
    description,
    isPublished,
    owner,
    videoFile: { url: videoFile.url, publicId: video.public_id },
    thumbnail: { url: thumbnail.url, publicId: thumbnail.public_id },
    duration: videoFile.duration,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, video, "Video Uploaded Successfully"));
});

export const getVideoByID = asyncHandler(async (req, res) => {
  const { videoID } = req.params;

  const video = await Video.findById(videoID);

  return res
    .status(200)
    .json(new ApiResponse(200, video, "Video Fetched Successfully"));
});

export const videoUpdate = asyncHandler(async (req, res) => {
  const { videoID } = req.params;
  const video = await Video.findById(videoID);
  let thumbnailLocalPath;
  const updateData = {};

  if (req.body.title) updateData.title = req.body.title;
  if (req.body.description) updateData.description = req.body.description;
  if (req.file?.path) {
    await deleteOnCloudinary(video.thumbnail.publicId);
    thumbnailLocalPath = req.file?.path;
  }
  console.log(thumbnailLocalPath);

  if (thumbnailLocalPath !== "") {
    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath);
    updateData.thumbnail.url = thumbnail.url;
    updateData.thumbnail.publicId = thumbnail.public_id;
  }

  console.log(updateData);

  const updateVideo = await Video.findByIdAndUpdate(
    videoID,
    {
      $set: updateData,
    },
    {
      new: true,
    }
  );
  return res
    .status(200)
    .json(new ApiResponse(200, updateVideo, "Updated Successfully"));
});

export const deleteVideo = asyncHandler(async (req, res) => {
  const videoId = req.params;
  const video = await Video.findById(videoId);

  if (!video) {
    throw new ApiError(400, "Video Cannot Find");
  }

  await deleteOnCloudinary(video.thumbnail.publicId);
  await deleteOnCloudinary(video.videoFile.publicId);

  await Video.findByIdAndDelete(videoId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Video Deleted Successfully"));
});

export const togglePublishStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { status } = req.body;

  const PublishStatus = await Video.findByIdAndUpdate(
    videoId,
    {
      $set: {
        isPublished: status,
      },
    },
    { new: true }
  );

  return res.status(200).json(200, PublishStatus, "Updated Successfully");
});
