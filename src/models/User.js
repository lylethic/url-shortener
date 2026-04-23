import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullname: { type: String, required: true, trim: true, maxlength: 50 },
    roleId:   { type: String, required: true },
    email: {
      type:      String,
      required:  true,
      trim:      true,
      lowercase: true,
      // Không đặt unique: true ở đây để tránh conflict với compound index bên dưới
    },
    // Khai báo password một lần duy nhất (đã có 2 khai báo trùng trước đây)
    password: { type: String, required: true, minlength: 6, select: false },

    isActive:  { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },

    createdBy: { type: String },
    updatedBy: { type: String },

    username: { type: String, default: null },
  },
  { timestamps: true },
);

// Compound unique index: cho phép tái sử dụng email sau khi soft-delete
// (email, false) và (email, true) là 2 entry khác nhau → hợp lệ
userSchema.index({ email: 1, isDeleted: 1 }, { unique: true });

// Unique index trên username (chỉ áp dụng cho giá trị non-null nhờ sparse)
userSchema.index({ username: 1 }, { unique: true, sparse: true });

export default mongoose.model('User', userSchema);
