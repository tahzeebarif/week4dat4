import { configureStore } from "@reduxjs/toolkit";
import { sportsApi } from "./sportsApi";
import liveScoreReducer from "./liveScoreSlice";

export const store = configureStore({
  reducer: {
    [sportsApi.reducerPath]: sportsApi.reducer,
    liveScore: liveScoreReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(sportsApi.middleware),
});
