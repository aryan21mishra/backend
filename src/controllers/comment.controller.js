import { asyncHandler } from "../utils/AsyncHandler";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { Comment } from "../models/comment.models";

export const addComment = asyncHandler(async (req, res) => {
  const { content, ownerId, videoId } = req.body;

  if (!content && !ownerId && !videoId) {
    throw new ApiError(400, "All field are required");
  }
  const comment = await Comment.create({
    content,
    owner: ownerId,
    video: videoId,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, comment, "Comment added Successfully"));
});

export const updateComment = asyncHandler(async (req, res) => {
  const { commentId, content } = req.body;

  if (!commentId || !content) {
    throw new ApiError(400, "All field are required");
  }

  const updatedComment = await Comment.findByIdAndUpdate(
    commentId,
    {
      $set: {
        content,
      },
    },
    {
      new: true,
    }
  );
  return res
    .status(200)
    .json(new ApiResponse(200, updateComment, "Comment Update Successfully"));
});

export const deleteComment = asyncHandler(async (req, res) => {
  const commentId = req.body;
  await Comment.findByIdAndDelete(commentId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Comment Deleted Successfully"));
});
