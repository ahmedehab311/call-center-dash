// src/redux/slices/systemRoleSlice.js
import { menusConfig } from "@/config/menus";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";

export const fetchSystemRole = createAsyncThunk(
  "systemRole/fetchSystemRole",
  async (apiBaseUrl, { rejectWithValue }) => {
    try {
      const systemName = Cookies.get("system_name");

      const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
      const res = await fetch(
        `/api/check-modules-access?apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`
      );

      const data = await res.json();
      console.log("data login",data);
      
      if (typeof data?.message === "string" && data.message.toLowerCase().includes("invalid token")) {
        throw new Error("Invalid token");
      }
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const systemRoleSlice = createSlice({
  name: "systemRole",
  initialState: {
    roleData: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSystemRole: (state) => {
      state.roleData = null;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSystemRole.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSystemRole.fulfilled, (state, action) => {
        state.loading = false;
        state.roleData = action.payload;
      })
      .addCase(fetchSystemRole.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSystemRole } = systemRoleSlice.actions;
export default systemRoleSlice.reducer;
