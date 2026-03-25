import { useEffect, useRef } from "react";
import { connectSocket, disconnectSocket } from "../services/socket";
import type { Post } from "../types/post.types";

export function useRealtimeFeed(onNewPost: (post: Post) => void) {
  const onNewPostRef = useRef(onNewPost);

  useEffect(() => {
    onNewPostRef.current = onNewPost;
  }, [onNewPost]);

  useEffect(() => {
    const socket = connectSocket();

    socket.on("newPost", (post: Post) => {
      console.log("New post received:", post);
      onNewPostRef.current(post);
    });

    return () => {
      disconnectSocket();
    };
  }, []);
}
