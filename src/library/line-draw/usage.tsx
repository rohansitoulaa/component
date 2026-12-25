import { LineDraw } from "./line-draw";

export function Route() {
  return (
    <LineDraw duration={3000}>
      <svg
        role="img"
        aria-label="The way from the station to the hotel"
        viewBox="0 0 200 80"
        className="w-full fill-none stroke-primary stroke-4"
      >
        <path d="M10 70c40 0 20-50 70-50s40 40 110 20" />
        <circle cx="190" cy="40" r="6" />
      </svg>
    </LineDraw>
  );
}
