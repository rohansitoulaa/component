import { Rating } from "./rating";

export function MugReview() {
  return (
    <form action="/reviews" method="post">
      <Rating name="stars" label="How is the mug?" required />
      <button type="submit">Send review</button>
    </form>
  );
}
