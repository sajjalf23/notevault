import { useState, useEffect } from "react";
import { api } from "../api";

export function useTags() {
  const [tags, setTags] = useState([]);

  useEffect(() => {
    api.getTags().then(setTags).catch(() => {});
  }, []);

  const refresh = () => api.getTags().then(setTags).catch(() => {});

  return { tags, refresh };
}
