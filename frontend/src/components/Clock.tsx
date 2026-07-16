import { useEffect, useState } from "react";

export function Clock({ className }: { className?: string }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return <span className={className}>{now.toLocaleTimeString("en-GB", { hour12: false })}</span>;
}
