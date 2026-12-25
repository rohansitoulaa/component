"use client";

import { useEffect, useState } from "react";
import { IconButton } from "./icon-button";

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

export default function Demo() {
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!refreshing) return;
    const timer = setTimeout(() => setRefreshing(false), 1800);
    return () => clearTimeout(timer);
  }, [refreshing]);

  return (
    <div className="flex items-center gap-2">
      <IconButton
        label="Refresh"
        variant="primary"
        loading={refreshing}
        loadingLabel="Refreshing"
        onClick={() => setRefreshing(true)}
      >
        <Icon d="M16.5 10a6.5 6.5 0 1 1-2-4.7l2 2m0-4v4h-4" />
      </IconButton>
      <IconButton label="Edit" variant="outline">
        <Icon d="m4 13-.5 3.5L7 16l9-9-3-3-9 9Z" />
      </IconButton>
      <IconButton label="Add">
        <Icon d="M10 4v12M4 10h12" />
      </IconButton>
      <IconButton label="Close" spin>
        <Icon d="m5 5 10 10M15 5 5 15" />
      </IconButton>
      <IconButton label="Delete" variant="destructive">
        <Icon d="M3.5 5.5h13M8 5.5v-2h4v2m-6.5 0 .5 11h8l.5-11" />
      </IconButton>
    </div>
  );
}
