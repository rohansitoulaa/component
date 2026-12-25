"use client";

import { useState } from "react";
import { Button } from "@/library/button/button";
import { ShapeTransition } from "./shape-transition";

const dishes = ["Tomato soup", "Leek pie", "Plum cake"];

export function LunchMenu() {
  const [dish, setDish] = useState(0);
  return (
    <>
      <ShapeTransition scene={dish} shape="tiles" className="h-96 rounded-xl">
        <h2 className="p-8 text-4xl font-bold">{dishes[dish]}</h2>
      </ShapeTransition>
      <Button onClick={() => setDish((dish + 1) % dishes.length)}>
        Next dish
      </Button>
    </>
  );
}
