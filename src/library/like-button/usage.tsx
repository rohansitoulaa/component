import { LikeButton } from "./like-button";

type PhotoLikesProps = {
  likesFromOthers: number;
  likedByMe: boolean;
  save: (liked: boolean) => void;
};

export function PhotoLikes({
  likesFromOthers,
  likedByMe,
  save,
}: PhotoLikesProps) {
  return (
    <LikeButton
      count={likesFromOthers}
      defaultLiked={likedByMe}
      onLikedChange={save}
    />
  );
}
