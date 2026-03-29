import { useState, useEffect } from "react";
import { listen } from "@tauri-apps/api/event";

export function useWindowVisibility() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const unlisten = listen<boolean>("window-visibility", (event) => {
      setVisible(event.payload);
    });

    return () => {
      unlisten.then((fn) => fn());
    };
  }, []);

  return visible;
}
