"use client";
import React from "react";
import { Button } from "@/components/ui/moving-border";

export default function MovingBorderDemo() {
  return (
    <div>
      <Button
        borderRadius="1.75rem"
        className="bg-background text-foreground border-divider"
      >
        Borders are cool
      </Button>
    </div>
  );
}
