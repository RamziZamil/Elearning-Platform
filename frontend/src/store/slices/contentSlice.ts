import { createSlice } from '@reduxjs/toolkit';

interface ContentState {
  selectedClass: string | null;
}

const initialState: ContentState = {
  selectedClass: null,
};

const contentSlice = createSlice({
  name: 'content',
  initialState,
  reducers: {
    setSelectedClass: (state, action) => {
      state.selectedClass = action.payload;
    },
  },
});

export const { setSelectedClass } = contentSlice.actions;
export default contentSlice.reducer;
