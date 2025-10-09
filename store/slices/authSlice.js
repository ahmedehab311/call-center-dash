import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { loginUser as loginUserService } from "@/app/[lang]/(auth)/services/authService";



const initialState = {
  admin: null,
  loading: false,
  error: null,
  messages: [],
};

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ credentials,apiBaseUrl,subdomain }, { rejectWithValue }) => {
    try {
      const userData = await loginUserService(credentials,apiBaseUrl,subdomain);
      return userData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.messages || "An unexpected error occurred"
      );
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUserData: (state, action) => {
      state.admin = action.payload.user;
      state.token = action.payload.token;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.fulfilled, (state, action) => {
        // عند نجاح الـ login، يتم تحديث بيانات المستخدم
        state.admin = action.payload.user;
        state.token = action.payload.token;
        state.messages = []; // نعيد تعيين الرسائل لأن الدخول كان ناجح
      })
      .addCase(loginUser.rejected, (state, action) => {
        // في حالة الفشل، سيتم تخزين الرسائل
        state.error = action.payload || "Login failed";
        state.messages = Array.isArray(action.payload)
          ? action.payload
          : [action.payload];
      });
  },
});
export const { logout } = authSlice.actions;
export default authSlice.reducer;
