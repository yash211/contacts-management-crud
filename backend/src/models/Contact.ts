import mongoose, { Schema, Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';


export interface IContact extends Document {
  id: string; // UUID
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | undefined;
  tags?: string[] | undefined;
  createdAt: Date;
  updatedAt: Date;
}

// Contact Schema
const ContactSchema = new Schema<IContact>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      default: () => uuidv4(),
      index: true,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      minlength: [2, 'First name must be at least 2 characters'],
      maxlength: [50, 'First name must not exceed 50 characters'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      minlength: [2, 'Last name must be at least 2 characters'],
      maxlength: [50, 'Last name must not exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: function (v: string) {
          // Email validation regex
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        },
        message: 'Please provide a valid email address',
      },
      index: true, // Index for faster queries
    },
    phone: {
      type: String,
      required: false,
      trim: true,
      validate: {
        validator: function (v: string | undefined) {
          
          if (!v) return true; 
          
          return /^\+[1-9]\d{1,14}$/.test(v);
        },
        message: 'Phone number must be in E.164 format (e.g., +1234567890)',
      },
    },
    tags: {
      type: [String],
      required: false,
      default: [],
      validate: {
        validator: function (v: string[]) {
          return v.every((tag) => typeof tag === 'string' && tag.trim().length > 0);
        },
        message: 'Tags must be non-empty strings',
      },
    },
  },
  {
    timestamps: {
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
   
    toJSON: {
      transform: function (doc: any, ret: any) {
        
        if (doc.createdAt) {
          ret.createdAt = doc.createdAt.toISOString();
        }
        if (doc.updatedAt) {
          ret.updatedAt = doc.updatedAt.toISOString();
        }
        
        if (ret._id) {
          delete ret._id;
        }
        if (ret.__v !== undefined) {
          delete ret.__v;
        }
        return ret;
      },
    },
    toObject: {
      transform: function (doc: any, ret: any) {
        if (doc.createdAt) {
          ret.createdAt = doc.createdAt.toISOString();
        }
        if (doc.updatedAt) {
          ret.updatedAt = doc.updatedAt.toISOString();
        }
       
        if (ret._id) {
          delete ret._id;
        }
        if (ret.__v !== undefined) {
          delete ret.__v;
        }
        return ret;
      },
    },
  }
);


// Export the model
export const Contact = mongoose.model<IContact>('Contact', ContactSchema);





