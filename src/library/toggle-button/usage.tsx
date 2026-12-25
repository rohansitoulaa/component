"use client";

import { useState } from "react";
import { ToggleButton } from "./toggle-button";

export function OpenNowFilter() {
  const [openNow, setOpenNow] = useState(false);

  return (
    <ToggleButton pressed={openNow} onPressedChange={setOpenNow}>
      Open now
    </ToggleButton>
  );
}
