"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Say } from "./say";

export function Grey() {
  const [bare, setBare] = useState(false);
  return (
    <>
      <div className="surprise-stage">
        <div className="grey" data-bare={bare || undefined}>
          <i />
          <b />
        </div>
      </div>
      <Say title="This bar is all one grey." sub={bare ? "It never changed. Your eyes did." : "One shade, from end to end. Don’t believe it?"}>
        <Button variant="glass" size="xl" className="h-11" onClick={() => setBare(!bare)}>
          {bare ? "Put it back" : "Take away the background"}
        </Button>
      </Say>
    </>
  );
}
