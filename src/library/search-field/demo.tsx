"use client";

import { useState } from "react";
import type { DemoProps } from "@/registry/define";
import type meta from "./meta";
import { SearchField } from "./search-field";

const recipes = ["Chickpea curry", "Lemon rice", "Lentil soup", "Momo"];

export default function Demo(props: DemoProps<typeof meta>) {
  const [query, setQuery] = useState("");
  const found = recipes.filter((recipe) =>
    recipe.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <SearchField
        {...props}
        label="Search recipes"
        placeholder="Search recipes"
        shortcut="mod+k"
        autoComplete="off"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul className="h-24 px-3 text-sm leading-6">
        {found.map((recipe) => (
          <li key={recipe}>{recipe}</li>
        ))}
        {found.length === 0 && (
          <li className="text-muted-foreground">No recipes found</li>
        )}
      </ul>
    </div>
  );
}
