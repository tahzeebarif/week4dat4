import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  liveMatches: [],
  scoreUpdates: {}, // { matchId: { homeScore, awayScore } }
  latestEvents: [], // last 10 events across all matches
  notifications: [], // toast notifications
  connectedMatchId: null,
  isConnected: false,
};

const liveScoreSlice = createSlice({
  name: "liveScore",
  initialState,
  reducers: {
    setLiveMatches: (state, action) => {
      state.liveMatches = action.payload;
      // Merge scores into scoreUpdates
      action.payload.forEach((match) => {
        state.scoreUpdates[match.id] = {
          homeScore: match.homeScore,
          awayScore: match.awayScore,
        };
      });
    },

    updateScore: (state, action) => {
      const { matchId, homeScore, awayScore, event } = action.payload;
      state.scoreUpdates[matchId] = { homeScore, awayScore };

      // Add to latest events feed
      if (event) {
        state.latestEvents = [
          { ...event, matchId },
          ...state.latestEvents,
        ].slice(0, 20);

        // Add notification for important events
        const importantEvents = ["GOAL", "WICKET", "RED_CARD", "SIX"];
        if (importantEvents.includes(event.type)) {
          state.notifications = [
            {
              id: event.id || Date.now(),
              event,
              matchId,
              timestamp: Date.now(),
            },
            ...state.notifications,
          ].slice(0, 5);
        }
      }
    },

    setMatchUpdate: (state, action) => {
      const match = action.payload;
      if (match) {
        state.scoreUpdates[match.id] = {
          homeScore: match.homeScore,
          awayScore: match.awayScore,
        };
        // Update in liveMatches array
        const idx = state.liveMatches.findIndex((m) => m.id === match.id);
        if (idx !== -1) state.liveMatches[idx] = match;
      }
    },

    setConnectedMatchId: (state, action) => {
      state.connectedMatchId = action.payload;
    },

    setSocketConnected: (state, action) => {
      state.isConnected = action.payload;
    },

    dismissNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        (n) => n.id !== action.payload
      );
    },

    clearNotifications: (state) => {
      state.notifications = [];
    },
  },
});

export const {
  setLiveMatches,
  updateScore,
  setMatchUpdate,
  setConnectedMatchId,
  setSocketConnected,
  dismissNotification,
  clearNotifications,
} = liveScoreSlice.actions;

export default liveScoreSlice.reducer;

// Selectors
export const selectLiveMatches = (state) => state.liveScore.liveMatches;
export const selectScoreUpdate = (matchId) => (state) =>
  state.liveScore.scoreUpdates[matchId];
export const selectLatestEvents = (state) => state.liveScore.latestEvents;
export const selectNotifications = (state) => state.liveScore.notifications;
export const selectIsConnected = (state) => state.liveScore.isConnected;
