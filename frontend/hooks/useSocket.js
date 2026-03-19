import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { io } from "socket.io-client";
import {
  setLiveMatches,
  updateScore,
  setMatchUpdate,
  setSocketConnected,
} from "../store/liveScoreSlice";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000";

let socketInstance = null;

export function useSocket() {
  const dispatch = useDispatch();
  const socketRef = useRef(null);

  useEffect(() => {
    // Create single socket instance
    if (!socketInstance) {
      socketInstance = io(SOCKET_URL, {
        transports: ["websocket", "polling"],
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
      });
    }

    socketRef.current = socketInstance;
    const socket = socketRef.current;

    socket.on("connect", () => {
      console.log("✅ Socket connected:", socket.id);
      dispatch(setSocketConnected(true));
    });

    socket.on("disconnect", () => {
      console.log("❌ Socket disconnected");
      dispatch(setSocketConnected(false));
    });

    socket.on("live_matches", (matches) => {
      dispatch(setLiveMatches(matches));
    });

    socket.on("score_update", (data) => {
      dispatch(updateScore(data));
    });

    socket.on("match_update", (match) => {
      dispatch(setMatchUpdate(match));
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("live_matches");
      socket.off("score_update");
      socket.off("match_update");
    };
  }, [dispatch]);

  const joinMatch = (matchId) => {
    if (socketRef.current) {
      socketRef.current.emit("join_match", matchId);
    }
  };

  const leaveMatch = (matchId) => {
    if (socketRef.current) {
      socketRef.current.emit("leave_match", matchId);
    }
  };

  return { joinMatch, leaveMatch, socket: socketRef.current };
}
