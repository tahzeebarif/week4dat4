import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const sportsApi = createApi({
  reducerPath: "sportsApi",
  baseQuery: fetchBaseQuery({ baseUrl: `${API_URL}/api` }),
  tagTypes: ["Matches", "Match", "Teams", "Standings"],
  endpoints: (builder) => ({
    // Get all matches (with optional sport/status filter)
    getMatches: builder.query({
      query: ({ sport = "all", status = "all" } = {}) =>
        `/matches?sport=${sport}&status=${status}`,
      providesTags: ["Matches"],
      // Poll every 30 seconds as fallback
      pollingInterval: 30000,
    }),

    // Get single match details
    getMatch: builder.query({
      query: (id) => `/matches/${id}`,
      providesTags: (result, error, id) => [{ type: "Match", id }],
    }),

    // Get teams
    getTeams: builder.query({
      query: ({ sport = "all" } = {}) => `/teams?sport=${sport}`,
      providesTags: ["Teams"],
    }),

    // Get standings
    getStandings: builder.query({
      query: () => `/standings`,
      providesTags: ["Standings"],
    }),
  }),
});

export const {
  useGetMatchesQuery,
  useGetMatchQuery,
  useGetTeamsQuery,
  useGetStandingsQuery,
} = sportsApi;
